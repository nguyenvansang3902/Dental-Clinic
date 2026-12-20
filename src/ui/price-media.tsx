"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Promotion } from "@/catalog/contracts";

export function PriceMedia({
  promotion,
  preview = false,
}: {
  promotion?: Promotion | null;
  preview?: boolean;
}) {
  const t = useTranslations();
  const [broken, setBroken] = useState("");
  if (promotion === null) return null;
  if (!promotion)
    return (
      <div className="price-media" aria-hidden="true">
        <div className="price-poster">
          <Image
            alt=""
            width={720}
            height={720}
            src="/ngoc-bien.webp"
            sizes="(max-width:767px) 90vw, 370px"
            loading="eager"
            fetchPriority="high"
          />
          <span className="poster-heading">
            <svg
              viewBox="0 0 40 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M25 11C19 8 15 2 9 4C2 6 3 14 5 20L10 34Q12 39 15 34C19 28 21 28 25 34Q28 39 30 34L35 19C40 3 28 0 20 7" />
            </svg>
            {t("brand")}
          </span>
        </div>
      </div>
    );
  const url = "/api/bang-gia/" + promotion.id;
  const error = () => setBroken(url);
  const video = promotion.mime.startsWith("video/");
  return (
    <aside className="price-media" aria-label={t("directory.promotion")}>
      {broken === url ? (
        <p>
          {promotion.description} {video && t("directory.videoError")}
        </p>
      ) : video ? (
        <video
          key={url}
          width={promotion.width}
          height={promotion.height}
          autoPlay={!preview}
          loop={!preview}
          muted={!preview}
          playsInline
          controls
          preload={preview ? "metadata" : "auto"}
          src={url}
          aria-label={promotion.description}
          onError={error}
        />
      ) : (
        <Image
          unoptimized
          width={promotion.width}
          height={promotion.height}
          alt={promotion.description}
          src={url}
          onError={error}
        />
      )}
    </aside>
  );
}
