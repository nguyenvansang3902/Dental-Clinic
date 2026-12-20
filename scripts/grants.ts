// SHOW GRANTS on MySQL 8.4. Compare effective table and column privileges.
// Column order is not significant. Older schemas may repeat a subset of an existing table privilege.
const settings = "SELECT, UPDATE (actor_id, updated_utc, value)";
const editor = "SELECT, INSERT, UPDATE";
const append = "SELECT, INSERT";
const policy = {
  identity: {
    audit_logs: append,
    login_challenges: append + ", UPDATE (setup_enc, used_utc)",
    recovery_codes: append + ", UPDATE (used_utc)",
    sessions: append + ", UPDATE (last_utc, revoked_utc)",
    users:
      append +
      ", UPDATE (active, auth_version, failed, invite_until, locked_until, password_hash, totp_enc, totp_step)",
  },
  booking: {
    appointment_events: append,
    appointment_links: append + ", UPDATE (expires_utc, revoked_utc)",
    appointment_slots: append + ", DELETE",
    appointments:
      append +
      ", UPDATE (blocked_until_utc, end_utc, lead_staff_id, needs_notice, recall_due_utc, revision, start_utc, status)",
    audit_logs: "INSERT",
    booking_requests: append,
    chairs: "SELECT, UPDATE (active)",
    consents: append,
    contacts: append,
    conversations: "SELECT (closed_utc, id)",
    deliveries: append + ", UPDATE (attempts, delivered_utc)",
    push_devices: append + ", UPDATE (info_enc, owner)",
    service_staff: "SELECT",
    services: "SELECT",
    settings,
    staff: "SELECT",
    time_off: append,
    working_hours: append + ", UPDATE (retired)",
  },
  chat: {
    appointment_events: "SELECT (appointment_id, created_utc, event_type, id)",
    appointments:
      "SELECT (code, conversation_id, created_utc, id, start_utc, status)",
    attachments: append,
    audit_logs: "INSERT",
    messages: append,
    settings,
    conversations:
      append +
      ", UPDATE (callback_due_utc, callback_enc, closed_utc, first_reply_utc, label, last_guest_utc, last_note_utc, last_read_utc, last_reply_utc, locale, updated_utc)",
    deliveries: "INSERT (chat_message_id, id, kind)",
    sessions:
      "SELECT (conversation_id, expires_utc, id, revoked_utc, scope, token_hash), INSERT (conversation_id, expires_utc, id, last_utc, scope, token_hash)",
  },
  content: {
    audit_logs: "INSERT",
    content_blocks: editor,
    posts: editor,
    price_history: append,
    price_items: editor,
    service_staff: editor,
    services: editor,
    settings,
    staff: "SELECT (active, code, id)",
    translations: editor,
    users: "SELECT (handle, id)",
  },
};
export type Role = keyof typeof policy;
function canonical(value: string) {
  const parts = value.split(/, (?=[A-Z])/);
  return parts
    .filter((p) => !p.includes("(") || !parts.includes(p.split(" ")[0]))
    .map((p) =>
      p.replace(
        /\(([a-z_, ]+)\)/g,
        (_, columns: string) =>
          "(" + columns.split(", ").sort().join(", ") + ")",
      ),
    )
    .sort()
    .join(";");
}
export function checkGrants(role: Role, qa: boolean, rows: string[]) {
  const account = qa
    ? "vts_check_" + (role === "identity" ? "id" : role)
    : "vts_" + role;
  const schema = qa ? "vts_checks" : "vts_demo";
  const required = new Map(Object.entries(policy[role]));
  for (const raw of rows) {
    const row = raw.replaceAll(String.fromCharCode(96), "");
    if (row === "GRANT USAGE ON *.* TO " + account + "@%") continue;
    const m = /^GRANT (.+) ON (\w+)\.(\w+) TO (\w+)@%$/.exec(row);
    if (!m || m[2] !== schema || m[4] !== account) return false;
    const expected = required.get(m[3]);
    if (!expected || canonical(m[1]) !== canonical(expected)) return false;
    required.delete(m[3]);
  }
  return !required.size;
}
