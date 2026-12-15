import { z } from "zod";

export const roles = ["OWNER", "ASSOCIATE"] as const;
export type Role = (typeof roles)[number];
export const operations = [
  "today",
  "sessions",
  "appointments",
  "chat",
  "contacts",
  "notes",
  "drafts",
  "prices",
  "visibility",
  "services",
  "schedule",
  "publish",
  "accounts",
  "audit",
  "backup",
  "export",
  "settings",
] as const;
export type Permission = (typeof operations)[number];
const staff = new Set<Permission>([
  "today",
  "sessions",
  "appointments",
  "chat",
  "contacts",
  "notes",
  "drafts",
]);
export function permits(role: string | null, action: string) {
  return operations.some(
    (p) =>
      p === action &&
      (role === "OWNER" || (role === "ASSOCIATE" && staff.has(p))),
  );
}
export function mayApplySensitiveChange(
  role: string | null,
  action: "accounts" | "prices" | "export",
  verified: boolean,
) {
  return verified && permits(role, action);
}
export const idle = 30 * 60_000,
  life = 12 * 60 * 60_000,
  challenge = 5 * 60_000,
  invitation = 15 * 60_000;
export const handle = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9._-]{2,39}$/);
const password = z
  .string()
  .min(12)
  .max(128)
  .refine((p) => p.trim().length >= 12);
const pin = z.string().regex(/^\d{6}$/);
const proof = { password, code: pin };
export const commands = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("begin"), handle, password }),
  z.strictObject({
    action: z.literal("verify"),
    code: pin,
    newPassword: password.optional(),
  }),
  z.strictObject({
    action: z.literal("recover"),
    code: z.string().regex(/^[a-f0-9]{6}(-[a-f0-9]{6}){3}$/i),
  }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({ action: z.literal("revoke"), id: z.uuid() }),
  z.strictObject({
    action: z.literal("password"),
    ...proof,
    newPassword: password,
  }),
  z.strictObject({ action: z.literal("invite"), ...proof, handle }),
  z.strictObject({ action: z.literal("renew"), ...proof, id: z.uuid() }),
  z.strictObject({
    action: z.literal("toggle"),
    ...proof,
    id: z.uuid(),
    active: z.boolean(),
  }),
]);
export type Command = z.infer<typeof commands>;
export type View = "accounts" | "today" | "sessions" | "audit";
export const actions = [
  "OWNER_CREATED",
  "INVITED",
  "REISSUED",
  "DISABLED",
  "ENABLED",
  "PASSWORD_CHANGED",
  "AUTH_FAILED",
  "LOCKED",
  "TOTP_ADDED",
  "RECOVERED",
  "LOGIN",
  "NEW_DEVICE",
  "LOGOUT",
  "REVOKED",
  "DENIED",
  "ACCOUNTS_VIEW",
  "AUDIT_VIEW",
] as const;
export type EventName = (typeof actions)[number];
export const errorNames = [
  "invalid",
  "denied",
  "expired",
  "limited",
  "badInput",
  "unavailable",
  "exists",
  "repeat",
  "mismatch",
  "stale",
] as const;
export type ErrorName = (typeof errorNames)[number];
