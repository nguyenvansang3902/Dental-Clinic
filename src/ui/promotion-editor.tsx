"use client";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  maxPromotionBytes,
  maxPromotionMB,
  promotionTypes,
  type Desk,
  type Command,
} from "@/catalog/contracts";
import { PriceMedia } from "./price-media";

export function PromotionEditor({
  data,
  save,
}: {
  data: Desk;
  save: (c: Command) => Promise<boolean>;
}) {
  const t = useTranslations("admin.editor");
  const [draft, setDraft] = useState<{ file: File; url: string }>();
  const [description, setDescription] = useState("");
  const [ready, setReady] = useState(false);
  const [error, fail] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(
    () => () => {
      if (draft) URL.revokeObjectURL(draft.url);
    },
    [draft],
  );
  const current = data.promotion;
  const hidden = data.hidden.includes("bang-gia");
  function choose(file?: File) {
    setReady(false);
    fail("");
    setDescription("");
    setDraft(undefined);
    if (!file) return;
    if (file.size > maxPromotionBytes) {
      fail("promoTooLarge");
      return;
    }
    if (!file.size || !promotionTypes.some((t) => t === file.type)) {
      fail("badMedia");
      return;
    }
    setDraft({ url: URL.createObjectURL(file), file });
  }
  function check(width: number, height: number) {
    if (!width || !height || width >= height) {
      fail("portraitOnly");
      return;
    }
    setReady(true);
  }
  const invalid = () => {
    setReady(false);
    fail("badMedia");
  };
  return (
    <section className="promo-editor">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && draft && description.trim())
            void save({
              action: "promotion",
              revision: data.revision,
              description,
              file: draft.file,
            });
        }}
      >
        <h2>{t("promoHeading")}</h2>
        <p>{t("promoFormat", { limit: maxPromotionMB })}</p>
        {hidden && <p role="status">{t("promoHiddenPage")}</p>}
        <label>
          {t("promoPick")}
          <input
            type="file"
            accept={promotionTypes.join(",")}
            ref={input}
            onChange={(e) => choose(e.target.files?.[0])}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {t(error, { limit: maxPromotionMB })}
          </p>
        )}
        {draft && !error && (
          <>
            <label>
              {t("promoDescribe")}
              <textarea
                required
                className="field"
                rows={3}
                maxLength={220}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <p className="hint">{t("promoRights")}</p>
          </>
        )}
        <div className="editor-actions">
          {draft && ready && !error && (
            <button className="btn primary" disabled={!description.trim()}>
              {t("promoPublish")}
            </button>
          )}
          {error || draft ? (
            <button
              type="button"
              className="action"
              onClick={() => {
                if (input.current) input.current.value = "";
                choose();
              }}
            >
              {t("cancel")}
            </button>
          ) : (
            current && (
              <button
                className="btn"
                type="button"
                onClick={() =>
                  save({
                    action: "promoVisible",
                    revision: data.revision,
                    visible: !current.visible,
                  })
                }
              >
                {t(current.visible ? "promoHide" : "promoShow")}
              </button>
            )
          )}
        </div>
      </form>
      <figure>
        <figcaption>
          {draft && !error
            ? t("preview")
            : !current
              ? t("promoDefault")
              : !current.visible || hidden
                ? t("promoOff")
                : t("promoCurrent")}
        </figcaption>
        {draft && !error ? (
          draft.file.type.startsWith("video/") ? (
            <video
              key={draft.url}
              src={draft.url}
              preload="metadata"
              playsInline
              controls
              aria-label={t("preview")}
              onError={invalid}
              onLoadedMetadata={(e) =>
                check(e.currentTarget.videoWidth, e.currentTarget.videoHeight)
              }
            />
          ) : (
            <Image
              key={draft.url}
              unoptimized
              src={draft.url}
              alt={t("preview")}
              width={1080}
              height={1350}
              onError={invalid}
              onLoad={(e) =>
                check(
                  e.currentTarget.naturalWidth,
                  e.currentTarget.naturalHeight,
                )
              }
            />
          )
        ) : current && (!current.visible || hidden) ? (
          <p>{current.description}</p>
        ) : (
          <PriceMedia promotion={current} preview />
        )}
      </figure>
    </section>
  );
}
