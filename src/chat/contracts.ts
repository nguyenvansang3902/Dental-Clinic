import { z } from "zod";
import { contact } from "../ui/demo";
import type { Locale } from "../i18n/locales";
import type { AppointmentStatus } from "../generated/prisma/client";

export const topics = [
  "price",
  "hours",
  "address",
  "book",
  "pain",
  "call",
] as const;
export const modes = ["ready", "treating", "away"] as const;
export const tags = ["", "new", "price", "schedule", "follow"] as const;
export type Topic = (typeof topics)[number];
export type Mode = (typeof modes)[number];
export type Tag = (typeof tags)[number];
export const maxPhoto = 5 * 1024 * 1024;
export const policyVersion = "chat-send-2";
const uuid = z.uuid(),
  locale = z.enum(["vi", "en", "zh"]);
const message = z.string().trim().max(1500);
const photo = z.strictObject({
  type: z.enum(["image/jpeg", "image/png", "image/webp"]),
  data: z
    .string()
    .min(8)
    .max(Math.ceil(maxPhoto / 3) * 4),
});
const call = z.strictObject({
  mobile: contact.shape.mobile,
  quote: z.string().trim().min(1).max(300).optional(),
  at: z.int().positive(),
});
export const chatCommand = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("hello") }),
  z.strictObject({
    action: z.literal("send"),
    key: uuid,
    locale,
    notice: z.literal(policyVersion),
    text: message,
    photo: photo.optional(),
    call: call.optional(),
  }),
  z.strictObject({ action: z.literal("photo"), id: uuid }),
  z.strictObject({ action: z.literal("staffPhoto"), id: uuid }),
  z.strictObject({ action: z.literal("history"), before: z.int().positive() }),
  z.strictObject({
    action: z.literal("thread"),
    id: uuid,
    before: z.int().positive().optional(),
  }),
  z.strictObject({
    action: z.literal("read"),
    id: uuid,
    through: z.int().positive(),
  }),
  z.strictObject({
    action: z.literal("reply"),
    id: uuid,
    key: uuid,
    text: message,
    link: z.enum(["dich-vu", "bang-gia", "call"]).optional(),
  }),
  z.strictObject({
    action: z.literal("note"),
    id: uuid,
    key: uuid,
    text: message.min(1),
  }),
  z.strictObject({ action: z.literal("label"), id: uuid, tag: z.enum(tags) }),
  z.strictObject({ action: z.literal("close"), id: uuid, closed: z.boolean() }),
  z.strictObject({
    action: z.literal("called"),
    id: uuid,
    at: z.int().positive(),
  }),
  z.strictObject({
    action: z.literal("duty"),
    mode: z.enum(modes),
    reply: z.string().trim().max(90),
  }),
  z.strictObject({
    action: z.literal("review"),
    topic: z.enum(topics),
    locale,
    text: message,
    source: z.int().min(0),
  }),
]);
export type ChatCommand = z.infer<typeof chatCommand>;
export type Send = Extract<ChatCommand, { action: "send" }>;
export type Payload = {
  text: string;
  link?: "dich-vu" | "bang-gia" | "call";
  call?: z.infer<typeof call>;
};
export type Line = Payload & {
  id: string;
  at: number;
  sender: "guest" | "clinic" | "note";
  image?: string;
};
export type Page = { lines: Line[]; more: boolean };
export type Answer = { source: number; vi: string; en?: string; zh?: string };
export type Duty = {
  mode: Mode;
  until: number;
  reply: string;
  answers: Partial<Record<Topic, Answer>>;
};
export type GuestView = Page & {
  started: boolean;
  closed: boolean;
  mode: Mode;
  reply: string;
  answers: Partial<Record<Topic, string>>;
  appointment?: { code: string; start: number; status: AppointmentStatus };
};
export type Row = {
  id: string;
  locale: Locale;
  closed: boolean;
  tag: Tag;
  guest: number;
  reply: number;
  read: number;
  updated: number;
  due: number;
  created: number;
  first: number;
};
export type Inbox = { duty: Duty; rows: Row[] };
export const unread = (r: Row) => r.guest > r.read;
export const waiting = (r: Row) => !r.closed && r.guest > r.reply;
export const shortId = (id: string) => id.slice(0, 6).toUpperCase();
export type StaffView = Page & { callback?: Payload["call"] };
export function checkCallback(at: number, now = Date.now()) {
  return at > now && at <= now + 7 * 86400000;
}
