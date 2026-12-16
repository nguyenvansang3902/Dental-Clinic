"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  BadgeInfo,
  BookOpen,
  BriefcaseMedical,
  CircleAlert,
  House,
  ListFilter,
  ScanSearch,
} from "lucide-react";
import { Book, Chat } from "./shared";
import { useConsultation } from "./consultation";
import type primary from "@/i18n/original.json";

const nhs = "https://www.nhs.uk/";
const sources = [
  [
    "American Dental Association",
    "https://www.mouthhealthy.org/all-topics-a-z/sensitive-teeth",
  ],
  ["NHS", nhs + "symptoms/toothache/"],
  ["NHS", nhs + "conditions/gum-disease/"],
  [
    "University Hospitals Sussex",
    "https://www.uhsussex.nhs.uk/services/oral-maxillofacial/orthodontics/",
  ],
  ["NHS", nhs + "conditions/knocked-out-tooth/"],
  [
    "Cleveland Clinic",
    "https://my.clevelandclinic.org/health/symptoms/10958-tooth-discoloration",
  ],
  [
    "NHS",
    nhs + "live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/",
  ],
  ["NHS", nhs + "symptoms/toothache/"],
];

// Small original line illustrations, repeated in the selected chapter's watercolour seal.
function Tooth({ index }: { index: number }) {
  const enamel =
    "M19 13C14 10 10 9 7 13C3 18 8 24 9 29C10 34 12 40 15 39C17 38 16 31 20 31C24 31 23 38 25 39C28 40 30 34 31 29L32 26M15 11Q20 14 24 11";
  const symbols = [
    "M34 3V23 M25.5 8L42.5 18 M25.5 18L42.5 8 M31 5L34 8L37 5 M31 21L34 18L37 21",
    "M37 2L26 15H33L30 25L42 11H35Z",
    "M34 4C33 10 27 13 27 18A7 7 0 0 0 41 18C41 13 35 8 34 4Z",
    "M7 22H32 M10 19H16V25H10Z M23 19H29V25H23Z M31 5L43 8L40 19L36 24L34 18L30 19Z",
    "M26 11C28 8 33 9 34 14 M35 18L34 22 M39 6V2 M41 10L45 8",
    "M34 3Q35 12 43 13Q35 14 34 23Q33 14 25 13Q33 12 34 3Z M14 16L14 21 M11.5 18.5H16.5",
    "M13 23Q19 30 25 23 M14 18V19 M24 18V19 M28 9C26 4 33 3 35 7C38 3 44 5 42 10L35 17Z",
    "M28 10C28 2 41 2 41 10C41 16 34 14 34 20M34 25V25.5",
  ];
  return (
    <svg
      viewBox="0 0 48 44"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={enamel} />
      <path d={symbols[index]} className="accent-line" />
    </svg>
  );
}

export default function Guide() {
  const g = useTranslations("guide"),
    h = useTranslations("intro"),
    t = useTranslations();
  const topics = g.raw("topics") as typeof primary.guide.topics;
  const [index, select] = useState(0);
  const topic = topics[index];
  const consult = useConsultation();
  const panel = useRef<HTMLElement>(null);
  const options = useRef<HTMLDivElement>(null);
  function choose(i: number) {
    select(i);
    consult?.suggest(topics[i]);
    requestAnimationFrame(() => {
      const target = panel.current;
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      if (matchMedia("(max-width: 759px)").matches) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      } else if (bounds.top < -20 || bounds.top > innerHeight * 0.6)
        target.scrollIntoView({ block: "start" });
    });
  }
  return (
    <section
      className="wrap handbook"
      id="kien-thuc"
      aria-labelledby="guide-title"
    >
      <div className="guide-index">
        <p className="tag">{h("byNeed")}</p>
        <h2 id="guide-title">{h("issue")}</h2>
        <p>{h("prepare")}</p>
        <div
          ref={options}
          className="topics"
          role="group"
          aria-label={g("label")}
        >
          {topics.map(({ name }, i) => (
            <button
              type="button"
              key={name}
              aria-controls="chapter"
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              <Tooth index={i} />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </div>
      <article
        className="chapter"
        id="chapter"
        tabIndex={-1}
        aria-labelledby="chapter-name"
        ref={panel}
      >
        <div className="chapter-head">
          <div className="tooth-seal">
            <Tooth index={index} />
          </div>
          <div aria-live="polite">
            <h3 id="chapter-name">{topic.name}</h3>
            <p className="hint">{g("notice")}</p>
          </div>
        </div>
        <div className="chapter-body" key={index}>
          {index === 4 && (
            <p className="urgent">
              <CircleAlert /> {g("danger")}
            </p>
          )}
          <div className="reading">
            <ScanSearch />
            <div>
              <h4>{g("sign")}</h4>
              <p>{topic.sign}</p>
            </div>
          </div>
          <div className="reading">
            <House />
            <div>
              <h4>{g("care")}</h4>
              <p>{topic.care}</p>
            </div>
          </div>
          <div className="reading">
            <BriefcaseMedical />
            <div>
              <h4>{g("visit")}</h4>
              <p>{topic.visit}</p>
            </div>
          </div>
          <p className="urgent">
            <CircleAlert />
            {g("urgent")}
          </p>
          <div className="actions">
            <Chat topic={topic} />
            <Book topic={topic} />
          </div>
          <details className="footnote">
            <summary>
              <BadgeInfo />
              {g("info")}
            </summary>
            <p>
              {g("disclaimer")} {t("legal")}
            </p>
            <a
              className="action"
              referrerPolicy="no-referrer"
              target="_blank"
              rel="noopener noreferrer"
              href={sources[index][1]}
            >
              <BookOpen />
              {g("link")} · {sources[index][0]}
            </a>
          </details>
          <button
            type="button"
            className="action back-topics"
            onClick={() => {
              options.current
                ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
                ?.focus({ preventScroll: true });
              options.current?.scrollIntoView({ block: "start" });
            }}
          >
            <ListFilter />
            {h("chooseTopic")}
          </button>
        </div>
      </article>
    </section>
  );
}
