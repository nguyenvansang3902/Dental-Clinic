"use client";
import { useState, useRef, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ShieldCheck, ChevronDown } from "lucide-react";
import { Logo } from "./shared";
import { Field, Submit, Feedback, NewPassword, send, values } from "./access";
import type { ErrorName } from "@/auth/policy";
type Stage = "begin" | "setup" | "verify" | "recover" | "save";
export default function Login() {
  const t = useTranslations("auth"),
    brand = useTranslations()("brand");
  const [stage, set] = useState<Stage>("begin"),
    [busy, wait] = useState(false),
    [error, fail] = useState<ErrorName>();
  const [label, user] = useState(""),
    [secret, seed] = useState(""),
    [qr, image] = useState(""),
    [required, reset] = useState(false),
    [codes, save] = useState<string[]>([]),
    [saved, mark] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  function next(to: Stage) {
    fail(undefined);
    set(to);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    const fields = values(e);
    if (busy) return;
    if (stage === "save") {
      if (saved) window.location.replace("/quan-tri");
      return;
    }
    if (fields.newPassword !== fields.again) return fail("mismatch");
    delete fields.again;
    if (stage === "recover") {
      fields.code = fields.recovery;
      delete fields.recovery;
    }
    wait(true);
    fail(undefined);
    try {
      const result = await send({
        ...fields,
        action: stage === "setup" ? "verify" : stage,
      });
      if (result.error) return fail(result.error);
      const data = result.data!;
      if (data.label) user(data.label);
      if (data.setup) {
        const issuer = encodeURIComponent(brand);
        const url =
          "otpauth://totp/" +
          issuer +
          ":" +
          encodeURIComponent(data.label!) +
          "?secret=" +
          data.setup +
          "&issuer=" +
          issuer +
          "&digits=6&period=30&algorithm=SHA1";
        const qrCode = await import("qrcode");
        image(
          await qrCode.toDataURL(url, {
            width: 236,
            margin: 4,
            errorCorrectionLevel: "M",
          }),
        );
        seed(data.setup);
        reset(Boolean(data.passwordRequired));
        next("setup");
      } else if (stage === "begin") next("verify");
      else if (data.codes) {
        image("");
        seed("");
        save(data.codes);
        next("save");
      } else window.location.replace("/quan-tri");
    } catch {
      fail("unavailable");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="gate">
      <header className="mast">
        <div className="wrap bar">
          <Logo />
          <span className="team">
            <ShieldCheck />
            {t("staff")}
          </span>
        </div>
      </header>
      <main className={"gate-main " + (stage === "begin" ? "" : "focused")}>
        <div className="shore" aria-hidden="true">
          <svg
            viewBox="0 0 640 580"
            className="tide"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path d="M-80 353Q240 715 740 294M-85 365Q240 748 745 307M-88 379Q240 786 748 320" />
          </svg>
          <div className="picture">
            <Image
              fill
              alt=""
              src="/cham-soc.jpg"
              sizes="(max-width:700px) 92vw, 520px"
              preload
            />
          </div>
        </div>
        <section className="gate-copy" aria-labelledby="page-title">
          <p className="tag">
            {stage === "save"
              ? t("access")
              : t("step", { n: stage === "begin" ? 1 : 2 })}
          </p>
          <h1 id="page-title" ref={title} tabIndex={-1}>
            {t(stage)}
          </h1>
          <p className="sub">{t(stage + "Hint", { handle: label })}</p>
          <form key={stage} method="post" className="id-form" onSubmit={submit}>
            {stage === "begin" && (
              <>
                <Field name="handle" />
                <Field name="password" />
              </>
            )}
            {stage === "setup" && (
              <>
                <div className="enrol">
                  <Image
                    src={qr}
                    unoptimized
                    width={236}
                    height={236}
                    alt={t("qr")}
                  />
                  <details>
                    <summary>{t("manual")}</summary>
                    <code>{secret}</code>
                  </details>
                </div>
                {required && <NewPassword />}
              </>
            )}
            {(stage === "setup" || stage === "verify") && <Field name="code" />}
            {stage === "recover" && <Field name="recovery" />}
            {stage === "save" && (
              <>
                <ul className="codes">
                  {codes.map((code, i) => (
                    <li key={i}>{code}</li>
                  ))}
                </ul>
                <label className="tick">
                  <input
                    type="checkbox"
                    checked={saved}
                    onChange={(e) => mark(e.target.checked)}
                  />
                  {t("saved")}
                </label>
              </>
            )}
            <Feedback error={error} />
            <Submit
              busy={busy}
              label={
                stage === "save"
                  ? "home"
                  : stage === "setup"
                    ? "activate"
                    : stage === "verify"
                      ? "begin"
                      : "continue"
              }
              disabled={stage === "save" && !saved}
            />
          </form>
          {stage === "begin" ? (
            <details className="first">
              <summary>
                {t("first")}
                <ChevronDown />
              </summary>
              <p>{t("firstHint")}</p>
              {process.env.NODE_ENV === "development" && (
                <p className="mt-3">{t("bootstrap")}</p>
              )}
            </details>
          ) : (
            stage !== "save" && (
              <div className="gate-links">
                {stage !== "setup" && (
                  <button
                    className="action"
                    disabled={busy}
                    onClick={() =>
                      next(stage === "verify" ? "recover" : "verify")
                    }
                  >
                    {t(stage === "verify" ? "useRecovery" : "useCode")}
                    <ArrowRight />
                  </button>
                )}
                <button
                  className="action"
                  disabled={busy}
                  onClick={() => {
                    seed("");
                    image("");
                    next("begin");
                  }}
                >
                  <ArrowLeft />
                  {t("back")}
                </button>
              </div>
            )
          )}
        </section>
      </main>
    </div>
  );
}
