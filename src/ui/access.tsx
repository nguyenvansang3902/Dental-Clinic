"use client";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  UserRound,
  KeyRound,
} from "lucide-react";
import type { Result } from "@/auth/service";
import type { ErrorName } from "@/auth/policy";

export async function send(data: Record<string, unknown>): Promise<Result> {
  try {
    const endpoint = "/api/quan-tri";
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) return { error: "denied" };
    const { csrf } = await response.json();
    const result = await fetch(endpoint, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json", "X-VTS-CSRF": csrf },
      body: JSON.stringify(data),
    });
    const body = await result.json();
    return result.ok ? { data: body } : { error: body.error || "unavailable" };
  } catch {
    return { error: "unavailable" };
  }
}
export function values(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}
export function Field({
  name,
  current = false,
}: {
  name: "handle" | "password" | "newPassword" | "again" | "code" | "recovery";
  current?: boolean;
}) {
  const t = useTranslations("auth"),
    [reveal, set] = useState(false);
  const password = ["password", "newPassword", "again"].includes(name);
  const pin = name === "code",
    user = name === "handle";
  const Icon = password ? LockKeyhole : user ? UserRound : KeyRound;
  return (
    <div className="id-field">
      <label htmlFor={"vts-" + name}>{t(current ? "current" : name)}</label>
      <div className="entry">
        <Icon aria-hidden />
        <input
          id={"vts-" + name}
          name={name}
          type={password && !reveal ? "password" : "text"}
          autoComplete={
            user
              ? "username"
              : password
                ? name === "password"
                  ? "current-password"
                  : "new-password"
                : pin
                  ? "one-time-code"
                  : "off"
          }
          spellCheck={false}
          autoCapitalize="none"
          inputMode={pin ? "numeric" : "text"}
          required
          minLength={password ? 12 : pin ? 6 : user ? 3 : 27}
          maxLength={password ? 128 : pin ? 6 : user ? 40 : 27}
          pattern={
            pin
              ? "[0-9]{6}"
              : user
                ? "[a-zA-Z0-9][a-zA-Z0-9._\\-]{2,39}"
                : undefined
          }
        />
        {password && (
          <button
            type="button"
            className="icon"
            aria-label={
              t(reveal ? "hide" : "show") +
              " · " +
              t(current ? "current" : name)
            }
            onClick={() => set(!reveal)}
          >
            {reveal ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    </div>
  );
}
export function NewPassword() {
  const t = useTranslations("auth");
  return (
    <>
      <Field name="newPassword" />
      <p className="hint">{t("strong")}</p>
      <Field name="again" />
    </>
  );
}
export function Feedback({ error }: { error?: ErrorName }) {
  const t = useTranslations("auth");
  return error ? (
    <p className="error" role="alert">
      {t("errors." + error)}
    </p>
  ) : null;
}
export function Submit({
  busy,
  label,
  disabled = false,
}: {
  busy: boolean;
  label: string;
  disabled?: boolean;
}) {
  const t = useTranslations("auth");
  return (
    <button
      disabled={busy || disabled}
      type="submit"
      className="btn primary full"
    >
      {busy ? (
        <>
          <LoaderCircle className="animate-spin" />
          {t("working")}
        </>
      ) : (
        t(label)
      )}
    </button>
  );
}
