import { atomic, type Tx } from "./db";
import { hashPassword, token } from "./crypto";
import { invitation, type EventName } from "./policy";

export async function record(
  tx: Tx,
  actor: string | null,
  action: EventName,
  target?: string,
) {
  await tx.auditLog.create({
    data: {
      actor_id: actor,
      action,
      resource_type: "identity",
      resource_id: target ?? null,
    },
  });
}
export async function invitationData() {
  const temporary = token();
  const password_hash = await hashPassword(temporary);
  return {
    temporary,
    data: {
      password_hash,
      active: true,
      failed: 0,
      locked_until: null,
      invite_until: new Date(Date.now() + invitation),
    },
  };
}
export async function createOwner() {
  const { temporary, data } = await invitationData();
  return atomic(async (tx) => {
    const existing = await tx.user.findFirst({ where: { role: "OWNER" } });
    if (
      existing &&
      (existing.totp_enc ||
        !existing.active ||
        !existing.invite_until ||
        existing.invite_until.getTime() > Date.now())
    )
      return null;
    const handle = "chu-phong-kham";
    if (existing) {
      const updated = await tx.user.updateMany({
        where: {
          id: existing.id,
          auth_version: existing.auth_version,
          totp_enc: null,
        },
        data: { ...data, auth_version: { increment: 1 } },
      });
      if (!updated.count) return null;
      await record(tx, existing.id, "REISSUED", existing.id);
      return { handle: existing.handle, temporary };
    }
    const owner = await tx.user.create({
      data: { ...data, role: "OWNER", handle, owner_key: "PRIMARY" },
    });
    await record(tx, owner.id, "OWNER_CREATED", owner.id);
    return { handle, temporary };
  });
}
