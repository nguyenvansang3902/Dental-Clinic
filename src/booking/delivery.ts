import { createTransport } from "nodemailer";
import { db as identity, calendarDb, origin } from "../auth/db";
import { activeKey, linkFor, person, reveal } from "./records";
import { notice } from "./message";
import type { PushSubscription } from "web-push";
import original from "../i18n/original.json";

export interface MessageAdapter {
  send(destination: string, text: string): Promise<{ simulated: boolean }>;
}
class LocalAdapter implements MessageAdapter {
  async send() {
    return { simulated: true };
  }
}
export const sms: MessageAdapter = new LocalAdapter(),
  zalo: MessageAdapter = new LocalAdapter();

async function notifyDevices(subject: string) {
  const publicKey = process.env.VTS_PUSH_PUBLIC,
    privateKey = process.env.VTS_PUSH_PRIVATE;
  if (
    !publicKey ||
    !privateKey ||
    process.env.VTS_ENABLE_EXTERNAL_PUSH !== "yes"
  )
    return;
  const push = await import("web-push");
  const active = await identity().user.findMany({
    where: { active: true, totp_enc: { not: null } },
    select: { id: true },
  });
  const devices = await calendarDb().pushDevice.findMany({
    where: { owner: { in: active.map((x) => x.id) } },
  });
  await Promise.allSettled(
    devices.map((d) =>
      push.sendNotification(
        reveal<PushSubscription>(d.id, d.info_enc),
        subject,
        {
          vapidDetails: {
            publicKey,
            privateKey,
            subject: "mailto:dev@example.invalid",
          },
          timeout: 4000,
        },
      ),
    ),
  );
}
async function drain() {
  const db = calendarDb();
  const host = process.env.VTS_SMTP_HOST,
    port = Number(process.env.VTS_SMTP_PORT);
  if (host !== "127.0.0.1" || port !== 3109 || process.env.VTS_ENV !== "local")
    return;
  const smtp = createTransport({
    host,
    port,
    secure: false,
    ignoreTLS: true,
    connectionTimeout: 2500,
    greetingTimeout: 2500,
    socketTimeout: 3500,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const tasks = await db.delivery.findMany({
    where: { delivered_utc: null, attempts: { lt: 5 } },
    orderBy: { created_utc: "asc" },
    take: 24,
  });
  for (const task of tasks) {
    const attempts = task.attempts + 1;
    if (
      !(
        await db.delivery.updateMany({
          where: { id: task.id, attempts: task.attempts, delivered_utc: null },
          data: { attempts },
        })
      ).count
    )
      continue;
    try {
      if (task.kind === "CHAT" && task.chat_message_id) {
        const subject = original.live.alert;
        const to = process.env.VTS_TEAM?.split(",");
        if (to?.length)
          await smtp.sendMail({
            from: "calendar@example.invalid",
            to,
            subject,
            text: subject + "\n" + origin() + "/quan-tri",
          });
        await notifyDevices(subject);
      } else {
        if (!task.appointment_id) continue;
        const a = await db.appointment.findUniqueOrThrow({
          where: { id: task.appointment_id },
        });
        const team = task.kind === "TEAM";
        const subject = team
          ? original.calendar.team
          : original.calendar.subject;
        const key = team ? null : await activeKey(db, a.id, Date.now());
        const to = team ? process.env.VTS_TEAM?.split(",") : person(a).email;
        if (to && (team || key))
          await smtp.sendMail({
            from: "calendar@example.invalid",
            to,
            subject,
            text: team
              ? subject + "\n" + origin() + "/quan-tri"
              : notice(
                  a.locale,
                  a.status,
                  +a.start_utc,
                  origin() + linkFor(a.locale, key!),
                ),
          });
        if (team) await notifyDevices(subject);
      }
      await db.delivery.update({
        where: { id: task.id },
        data: { delivered_utc: new Date() },
      });
    } catch {
      /* The desk shows failed deliveries, without logging mailbox data. */
    }
  }
}
let last = Promise.resolve();
export function flush() {
  last = last.then(drain).catch(() => {});
  return last;
}
