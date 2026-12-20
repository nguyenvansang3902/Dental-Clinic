import type { User } from "../generated/prisma/client";
import { localBackup } from "./health";
import { atomic, testing, type Tx } from "./db";
import {
  challenge,
  idle,
  life,
  permits,
  mayApplySensitiveChange,
  type ErrorName,
  type Command,
  type View,
} from "./policy";
import {
  correct,
  digest,
  factor,
  hashPassword,
  open,
  recoveryCodes,
  recoveryDigest,
  seal,
  token,
  verifiedStep,
} from "./crypto";
import { invitationData, record } from "./users";

export type Result = {
  error?: ErrorName;
  grant?: string;
  session?: string;
  device?: string;
  clear?: boolean;
  data?: {
    setup?: string;
    label?: string;
    passwordRequired?: boolean;
    codes?: string[];
    temporary?: string;
  };
};
const fail = (error: ErrorName): Result => ({ error });
const locked = (u: User) =>
  u.locked_until && u.locked_until.getTime() > Date.now();
async function lock(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM users WHERE id=${id} FOR UPDATE`;
  return tx.user.findUniqueOrThrow({ where: { id } });
}
async function wrong(tx: Tx, u: User) {
  const failed = u.failed + 1;
  const suspend = failed >= 5;
  await tx.user.update({
    where: { id: u.id },
    data: suspend
      ? {
          failed: 0,
          locked_until: new Date(Date.now() + 15 * 60_000),
          auth_version: { increment: 1 },
        }
      : { failed },
  });
  await record(tx, u.id, suspend ? "LOCKED" : "AUTH_FAILED");
  return fail("invalid");
}
async function revokeAll(tx: Tx, user_id: string, except?: string) {
  await tx.session.updateMany({
    where: {
      user_id,
      scope: "ADMIN",
      revoked_utc: null,
      ...(except ? { id: { not: except } } : {}),
    },
    data: { revoked_utc: new Date() },
  });
}

export function staffForContent(raw: string) {
  return atomic(async (tx) => {
    const auth = await current(tx, raw, true);
    if (!auth || !permits(auth.user.role, "drafts")) return null;
    return { id: auth.user.id, role: auth.user.role };
  });
}
export function authorizeExport(raw: string, password: string, code: string) {
  return atomic(async (tx) => {
    const auth = await current(tx, raw);
    if (!auth || !permits(auth.user.role, "export")) return false;
    const u = auth.user;
    if (locked(u) || !u.totp_enc) return false;
    const step = (await correct(u.password_hash, password))
      ? verifiedStep(open(u.id, u.totp_enc), code)
      : null;
    if (step === null) {
      await wrong(tx, u);
      return false;
    }
    if (!mayApplySensitiveChange(u.role, "export", step > u.totp_step))
      return false;
    await tx.user.update({
      where: { id: u.id },
      data: { totp_step: step, failed: 0 },
    });
    return true;
  });
}
async function issue(tx: Tx, u: User, setup: boolean) {
  const grant = token(),
    seed = setup ? factor(u.handle).secret.base32 : undefined;
  await tx.loginChallenge.create({
    data: {
      user_id: u.id,
      version: u.auth_version,
      token_hash: digest("grant", grant),
      expires_utc: new Date(Date.now() + challenge),
      setup_enc: seed ? seal(u.id, seed) : null,
    },
  });
  return {
    grant,
    data: {
      setup: seed,
      label: u.handle,
      passwordRequired: Boolean(u.invite_until),
    },
  };
}
async function begin(
  tx: Tx,
  c: Extract<Command, { action: "begin" }>,
): Promise<Result> {
  const probe = await tx.user.findUnique({ where: { handle: c.handle } });
  const ok = await correct(probe?.password_hash, c.password);
  if (!probe) {
    await record(tx, null, "AUTH_FAILED");
    return fail("invalid");
  }
  const u = await lock(tx, probe.id);
  if (
    !u.active ||
    locked(u) ||
    u.auth_version !== probe.auth_version ||
    (u.invite_until && u.invite_until.getTime() <= Date.now())
  ) {
    await record(tx, u.id, "AUTH_FAILED");
    return fail("invalid");
  }
  if (!ok) return wrong(tx, u);
  return issue(tx, u, !u.totp_enc);
}

async function second(
  tx: Tx,
  c: Extract<Command, { action: "verify" | "recover" }>,
  raw: string,
  device: string,
): Promise<Result> {
  const token_hash = digest("grant", raw);
  const probe = await tx.loginChallenge.findUnique({ where: { token_hash } });
  if (!probe) return fail("expired");
  const u = await lock(tx, probe.user_id);
  const grant = await tx.loginChallenge.findUniqueOrThrow({
    where: { token_hash },
  });
  const now = new Date();
  if (
    !u.active ||
    locked(u) ||
    grant.used_utc ||
    grant.version !== u.auth_version ||
    grant.expires_utc <= now ||
    (u.invite_until && u.invite_until <= now)
  )
    return fail("expired");
  async function consume() {
    await tx.loginChallenge.update({
      where: { token_hash },
      data: { used_utc: now, setup_enc: null },
    });
  }
  if (c.action === "recover") {
    if (grant.setup_enc || !u.totp_enc) return fail("invalid");
    const taken = await tx.recoveryCode.updateMany({
      where: {
        user_id: u.id,
        code_hash: recoveryDigest(u.id, c.code),
        used_utc: null,
      },
      data: { used_utc: now },
    });
    if (!taken.count) return wrong(tx, u);
    await consume();
    await revokeAll(tx, u.id);
    const next = await tx.user.update({
      where: { id: u.id },
      data: { auth_version: { increment: 1 } },
    });
    await record(tx, u.id, "RECOVERED");
    return issue(tx, next, true);
  }
  const setup = grant.setup_enc;
  const encoded = setup ?? u.totp_enc;
  if (!encoded) return fail("expired");
  if (
    u.invite_until &&
    (!c.newPassword || (await correct(u.password_hash, c.newPassword)))
  )
    return fail("mismatch");
  if (!u.invite_until && c.newPassword) return fail("badInput");
  const step = verifiedStep(open(u.id, encoded), c.code);
  if (step === null) return wrong(tx, u);
  if (!setup && step <= u.totp_step) return fail("repeat");
  await consume();
  let codes: string[] | undefined;
  if (setup) {
    codes = recoveryCodes();
    await tx.recoveryCode.updateMany({
      where: { user_id: u.id, used_utc: null },
      data: { used_utc: now },
    });
    await tx.recoveryCode.createMany({
      data: codes.map((code) => ({
        user_id: u.id,
        code_hash: recoveryDigest(u.id, code),
      })),
    });
    await revokeAll(tx, u.id);
    await record(tx, u.id, "TOTP_ADDED");
  }
  await tx.user.update({
    where: { id: u.id },
    data: {
      failed: 0,
      locked_until: null,
      totp_step: step,
      ...(setup
        ? {
            totp_enc: new Uint8Array(setup),
            auth_version: { increment: 1 },
            invite_until: null,
          }
        : {}),
      ...(c.newPassword
        ? { password_hash: await hashPassword(c.newPassword) }
        : {}),
    },
  });
  const browser = device || token(),
    device_hash = digest("device", browser);
  const known = await tx.session.findFirst({
    where: { user_id: u.id, device_hash, scope: "ADMIN" },
    select: { id: true },
  });
  if (!known) await record(tx, u.id, "NEW_DEVICE");
  const session = token();
  await tx.session.create({
    data: {
      user_id: u.id,
      token_hash: digest("session", session),
      device_hash,
      scope: "ADMIN",
      expires_utc: new Date(Date.now() + life),
      last_utc: now,
    },
  });
  await record(tx, u.id, "LOGIN");
  return { session, device: browser, data: { codes } };
}

async function current(tx: Tx, raw: string, touch = true) {
  if (!raw) return null;
  const token_hash = digest("session", raw);
  const ref = await tx.session.findUnique({
    where: { token_hash },
    select: { user_id: true, scope: true },
  });
  if (!ref?.user_id || ref.scope !== "ADMIN") return null;
  const user = await lock(tx, ref.user_id);
  const now = new Date();
  const session = await tx.session.findFirst({
    where: {
      token_hash,
      scope: "ADMIN",
      user_id: user.id,
      revoked_utc: null,
      expires_utc: { gt: now },
      last_utc: { gt: new Date(+now - idle) },
    },
  });
  if (!session || !user.active || !user.totp_enc) return null;
  if (touch)
    await tx.session.update({
      where: { id: session.id },
      data: { last_utc: now },
    });
  return { user, session };
}
async function manage(
  tx: Tx,
  c: Exclude<Command, { action: "begin" | "verify" | "recover" }>,
  raw: string,
): Promise<Result> {
  const auth = await current(tx, raw);
  if (!auth) return fail("expired");
  const { user: u, session } = auth;
  if (c.action === "logout") {
    await tx.session.update({
      where: { id: session.id },
      data: { revoked_utc: new Date() },
    });
    await record(tx, u.id, "LOGOUT");
    return { clear: true };
  }
  if (c.action === "revoke") {
    const updated = await tx.session.updateMany({
      where: { id: c.id, user_id: u.id, scope: "ADMIN", revoked_utc: null },
      data: { revoked_utc: new Date() },
    });
    await record(tx, u.id, updated.count ? "REVOKED" : "DENIED");
    return updated.count ? { clear: c.id === session.id } : fail("denied");
  }
  if (!permits(u.role, c.action === "password" ? "sessions" : "accounts")) {
    await record(tx, u.id, "DENIED");
    return fail("denied");
  }
  if (locked(u)) return fail("limited");
  if (!u.totp_enc || !(await correct(u.password_hash, c.password)))
    return wrong(tx, u);
  const step = verifiedStep(open(u.id, u.totp_enc), c.code);
  if (step === null) return wrong(tx, u);
  if (step <= u.totp_step) return fail("repeat");
  if (
    c.action !== "password" &&
    !mayApplySensitiveChange(u.role, "accounts", step > u.totp_step)
  )
    return fail("denied");
  await tx.user.update({
    where: { id: u.id },
    data: { totp_step: step, failed: 0 },
  });
  if (c.action === "password") {
    if (c.password === c.newPassword) return fail("mismatch");
    await tx.user.update({
      where: { id: u.id },
      data: {
        password_hash: await hashPassword(c.newPassword),
        auth_version: { increment: 1 },
      },
    });
    await revokeAll(tx, u.id);
    await record(tx, u.id, "PASSWORD_CHANGED");
    return { clear: true };
  }
  if (c.action === "invite") {
    if (await tx.user.findUnique({ where: { handle: c.handle } }))
      return fail("exists");
    const { data, temporary } = await invitationData();
    const added = await tx.user.create({
      data: { ...data, role: "ASSOCIATE", handle: c.handle },
    });
    await record(tx, u.id, "INVITED", added.id);
    return { data: { temporary } };
  }
  const target = await tx.user.findFirst({
    where: { id: c.id, role: "ASSOCIATE" },
  });
  if (!target) {
    await record(tx, u.id, "DENIED");
    return fail("denied");
  }
  const other = await lock(tx, target.id);
  if (c.action === "renew") {
    if (other.totp_enc || !other.active) return fail("stale");
    const { data, temporary } = await invitationData();
    await tx.user.update({
      where: { id: other.id },
      data: { ...data, auth_version: { increment: 1 } },
    });
    await record(tx, u.id, "REISSUED", other.id);
    return { data: { temporary } };
  }
  if (c.active === other.active) return fail("stale");
  await tx.user.update({
    where: { id: other.id },
    data: { active: c.active, auth_version: { increment: 1 } },
  });
  await revokeAll(tx, other.id);
  await record(tx, u.id, c.active ? "ENABLED" : "DISABLED", other.id);
  return {};
}
export function execute(
  command: Command,
  session: string,
  grant: string,
  device: string,
): Promise<Result> {
  return atomic(async (tx) => {
    if (command.action === "begin") return begin(tx, command);
    if (command.action === "verify" || command.action === "recover")
      return second(tx, command, grant, device);
    return manage(tx, command, session);
  });
}
async function notices(tx: Tx, user: User, now: number) {
  const owner = user.role === "OWNER";
  const filter = owner ? {} : { actor_id: user.id };
  const warnings = await tx.auditLog.findMany({
    where: {
      ...filter,
      action: {
        in: [
          "NEW_DEVICE",
          "LOCKED",
          "RECOVERED",
          "PASSWORD_CHANGED",
          "DISABLED",
          "REISSUED",
        ],
      },
      created_utc: { gt: new Date(now - 86400000) },
    },
    orderBy: { created_utc: "desc" },
    take: 5,
    select: {
      action: true,
      created_utc: true,
      actor: { select: { handle: true } },
    },
  });
  const failed = await tx.auditLog.findMany({
    where: {
      ...filter,
      action: { in: ["AUTH_FAILED", "LOCKED"] },
      created_utc: { gt: new Date(now - 600000) },
    },
    select: { id: true },
    take: 5,
  });
  const backup =
    owner &&
    process.env.VTS_ENV === "local" &&
    process.env.NODE_ENV !== "production"
      ? localBackup(testing())
      : null;
  return { warnings, surge: failed.length >= 5, backup };
}
export function securityNotices(raw: string) {
  return atomic(async (tx) => {
    const auth = await current(tx, raw, false);
    if (!auth || !permits(auth.user.role, "sessions")) return null;
    const { warnings, ...details } = await notices(tx, auth.user, Date.now());
    return {
      ...details,
      handle: auth.user.handle,
      warnings: warnings.map((e) => ({
        time: e.created_utc.toISOString(),
        action: e.action,
        actor: e.actor?.handle,
      })),
    };
  });
}
export async function dashboard(raw: string, view: View) {
  return atomic(async (tx) => {
    const auth = await current(tx, raw);
    if (!auth) return null;
    const { user, session } = auth;
    if (!permits(user.role, view)) {
      await record(tx, user.id, "DENIED");
      return { denied: true as const };
    }
    const now = Date.now();
    const { warnings, surge, backup } = await notices(tx, user, now);
    const sessions =
      view === "sessions"
        ? await tx.session.findMany({
            where: {
              scope: "ADMIN",
              user_id: user.id,
              revoked_utc: null,
              last_utc: { gt: new Date(now - idle) },
              expires_utc: { gt: new Date(now) },
            },
            select: { id: true, last_utc: true },
            orderBy: { last_utc: "desc" },
          })
        : [];
    const accounts =
      view === "accounts"
        ? await tx.user.findMany({
            select: {
              id: true,
              handle: true,
              role: true,
              active: true,
              invite_until: true,
            },
            orderBy: { created_utc: "desc" },
          })
        : [];
    if (view === "accounts") await record(tx, user.id, "ACCOUNTS_VIEW");
    if (view === "audit") await record(tx, user.id, "AUDIT_VIEW");
    const logs =
      view === "audit"
        ? await tx.auditLog.findMany({
            where: { resource_type: { in: ["identity", "calendar"] } },
            take: 80,
            orderBy: [{ created_utc: "desc" }, { id: "desc" }],
            select: {
              action: true,
              actor: { select: { handle: true } },
              resource_id: true,
              created_utc: true,
            },
          })
        : [];
    const people = logs.length
      ? await tx.user.findMany({
          select: { id: true, handle: true },
          where: {
            id: {
              in: logs.flatMap((e) => (e.resource_id ? [e.resource_id] : [])),
            },
          },
        })
      : [];
    const event = (item: (typeof warnings)[number]) => ({
      time: item.created_utc.toISOString(),
      action: item.action,
      actor: item.actor?.handle,
    });
    return {
      denied: false as const,
      view,
      owner: user.role === "OWNER",
      handle: user.handle,
      expires: Math.min(+session.expires_utc, now + idle),
      warnings: warnings.map(event),
      surge,
      backup,
      sessions: sessions.map((s) => ({
        id: s.id,
        current: s.id === session.id,
        time: s.last_utc.toISOString(),
      })),
      accounts: accounts.map((a) => ({
        id: a.id,
        handle: a.handle,
        role: a.role,
        active: a.active,
        pending: !!a.invite_until,
      })),
      events: logs.map((e) => ({
        ...event(e),
        target: people.find((p) => p.id === e.resource_id)?.handle,
      })),
    };
  });
}
export type Dashboard = Extract<
  Awaited<ReturnType<typeof dashboard>>,
  { denied: false }
>;
export function staffForChat(raw: string, touch = false) {
  return atomic(async (tx) => {
    const auth = await current(tx, raw, touch);
    if (!auth || !permits(auth.user.role, "chat")) return null;
    return { id: auth.user.id, role: auth.user.role };
  });
}
export function staffForCalendar(raw: string, settings = false, touch = true) {
  return atomic(async (tx) => {
    const auth = await current(tx, raw, touch);
    if (!auth) return null;
    const { id, role } = auth.user;
    if (!permits(role, settings ? "schedule" : "appointments")) {
      await record(tx, id, "DENIED");
      return null;
    }
    return { id, role };
  });
}
