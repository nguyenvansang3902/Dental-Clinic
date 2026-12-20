import { displayDate } from "@/i18n/display";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BookOpen, Newspaper, MapPin, Stethoscope } from "lucide-react";
import { pageMetadata } from "@/catalog/seo";
import {
  postArea,
  detailKeys,
  sections,
  type Section,
} from "@/catalog/contracts";
import { directory } from "@/catalog/public";
import { Rates, DirectoryList } from "@/ui/rates";
import { QuickNav } from "@/ui/shared";
type Params = {
  searchParams: Promise<{ loai?: string }>;
  params: Promise<{ locale: string; section: string; slug?: string[] }>;
};
export const dynamic = "force-dynamic";
async function resolve(props: Params) {
  const { locale, section, slug = [] } = await props.params;
  const area = section as Section;
  if (!sections.includes(area) || slug.length > 1) notFound();
  const data = await directory();
  if (data.hidden.includes(area)) notFound();
  const service =
    area === "dich-vu"
      ? data.services.find((v) => v.slug === slug[0])
      : undefined;
  const posts = data.articles.filter((p) => postArea(p.category) === area);
  const article = posts.find((p) => p.slug === slug[0]);
  if (slug.length && !service && !article) notFound();
  const t = await getTranslations("directory");
  return {
    locale,
    area,
    data,
    service,
    article,
    posts,
    t,
    title: service?.name || article?.title || t("headers." + area),
  };
}
export async function generateMetadata(props: Params) {
  const { area, title, article, service } = await resolve(props);
  return pageMetadata(
    "/" + [area, article?.slug || service?.slug].filter(Boolean).join("/"),
    title,
    article?.body || service?.details.audience,
  );
}
export default async function Page(props: Params) {
  const { locale, area, data, service, article, posts, t, title } =
    await resolve(props);
  const all = await getTranslations();
  const topic =
    area === "tin-tuc" ? (await props.searchParams).loai : undefined;
  const filter = topic === "health" || topic === "offer" ? topic : "all";
  const news = posts.filter((p) => filter === "all" || p.category === filter);
  const base = "/" + locale + "/",
    detail = !!(service || article),
    prices = area === "bang-gia";
  const blocks = data.blocks.filter((b) => b.page === area);
  const items = data.services
    .map((s) => ({
      slug: s.slug,
      name: s.name,
      group: s.group,
      intro: s.details.audience.slice(0, 180),
      rates: prices ? data.rates.filter((p) => p.service === s.id) : [],
    }))
    .filter((s) => !prices || s.rates.length);
  const rates = data.rates.filter((r) => r.service === service?.id);
  const by = (name: string, date: string) => (
    <p className="byline">
      {t("author", { name })} ·{" "}
      {t("review", { date: displayDate(date, locale) })}
    </p>
  );
  return (
    <main id="main" className="directory">
      <div className="directory-hero">
        <div className="wrap">
          <nav>
            <a href={base}>{all("home")}</a> /{" "}
            {detail ? (
              <a href={base + area}>{t("names." + area)}</a>
            ) : (
              t("names." + area)
            )}
          </nav>
          <div className="directory-title">
            <div>
              {service && <p className="tag">{service.group}</p>}
              <h1>{title}</h1>
              {article && area === "tin-tuc" && (
                <p className="tag">{t("categories." + article.category)}</p>
              )}
              {article && by(article.by, article.date)}
              {prices && <p>{t("reference")}</p>}
              {service && service.booking !== "DIRECT" && (
                <p>
                  {t(service.booking === "OFFLINE" ? "offline" : "consult")}
                </p>
              )}
            </div>
            <QuickNav
              directory
              service={
                service && service.booking !== "OFFLINE"
                  ? service.slug
                  : undefined
              }
            />
          </div>
        </div>
      </div>
      <div className="wrap directory-body">
        {service ? (
          <>
            <div className="service-notes">
              {detailKeys.map((k) => (
                <section key={k}>
                  <h2>{t("details." + k)}</h2>
                  <p>
                    {service.details[k] ||
                      all("pending", { field: t("details." + k) })}
                  </p>
                </section>
              ))}
            </div>
            {!!rates.length && (
              <section>
                <h2>{t("priceTitle")}</h2>
                <p>{t("reference")}</p>
                <Rates rates={rates} name={service.name} />
              </section>
            )}
          </>
        ) : article ? (
          <article className="reading">
            <p>{article.body}</p>
          </article>
        ) : (
          <>
            {blocks.map((b) => (
              <article className="reading" key={b.key}>
                <h2>{b.title}</h2>
                <p>{b.text}</p>
              </article>
            ))}
            {(prices || area === "dich-vu") && (
              <DirectoryList
                items={items}
                prices={prices}
                promotion={prices ? data.promotion : undefined}
              />
            )}
            {area === "kien-thuc" && (
              <>
                {!data.hidden.includes("guide") && (
                  <a className="action" href={base + "#kien-thuc"}>
                    <BookOpen />
                    {t("guide")}
                  </a>
                )}
                {posts.map((p) => (
                  <article key={p.slug} className="reading">
                    <h2>
                      <a href={base + area + "/" + p.slug}>{p.title}</a>
                    </h2>
                    {by(p.by, p.date)}
                  </article>
                ))}
                {!posts.length && data.hidden.includes("guide") && (
                  <p>{t("newsNone")}</p>
                )}
              </>
            )}
            {area === "gioi-thieu" && (
              <section className="directory-empty about-clinic">
                <div>
                  {!blocks.length && (
                    <>
                      <h2>{t("aboutHeading")}</h2>
                      <p>{t("aboutCopy")}</p>
                    </>
                  )}
                  {!data.hidden.includes("bac-si") && (
                    <div className="about-doctor">
                      <span className="tag">{t("ownerLabel")}</span>
                      <h2>{t("doctorTitle")}</h2>
                      <a href={base + "bac-si"} className="action">
                        <Stethoscope />
                        {t("doctor")}
                      </a>
                    </div>
                  )}
                </div>
                <div className="dental-still">
                  <Image
                    loading="eager"
                    fill
                    alt=""
                    sizes="(max-width:767px) 92vw, 550px"
                    src="/cham-soc.jpg"
                  />
                </div>
              </section>
            )}
            {area === "tin-tuc" && (
              <section className="news">
                <nav aria-label={t("category")}>
                  {["all", "health", "offer"].map((k) => (
                    <a
                      key={k}
                      aria-current={filter === k ? "page" : undefined}
                      href={base + area + (k === "all" ? "" : "?loai=" + k)}
                    >
                      {t(k === "all" ? k : "categories." + k)}
                    </a>
                  ))}
                </nav>
                {!news.length && (
                  <div className="news-empty">
                    <Newspaper aria-hidden="true" />
                    <h2>{t("newsNone")}</h2>
                    <p>
                      {t(
                        filter === "health"
                          ? "noHealth"
                          : filter === "offer"
                            ? "noOffers"
                            : "newsHint",
                      )}
                    </p>
                  </div>
                )}
                {news.map((p) => (
                  <article key={p.slug}>
                    <div>
                      <span className="tag">
                        {t("categories." + p.category)}
                      </span>
                      {by(p.by, p.date)}
                    </div>
                    <div>
                      <h2>
                        <a href={base + area + "/" + p.slug}>{p.title}</a>
                      </h2>
                      <p>
                        {p.body.length > 180
                          ? p.body.slice(0, 180) + "…"
                          : p.body}
                      </p>
                    </div>
                  </article>
                ))}
              </section>
            )}
            {!blocks.length && area === "bac-si" && (
              <section className="reading">
                <Stethoscope />
                <h2>{all("intro.owner", { clinic: all("brand") })}</h2>
                <p>{all("intro.consultation")}</p>
              </section>
            )}
            {!blocks.length && area === "lien-he" && (
              <section className="reading">
                <MapPin />
                <h2>{all("brand")}</h2>
                <p>{all("pending", { field: t("address") })}</p>
              </section>
            )}
            {!blocks.length &&
              (area === "chinh-sach" || area === "dieu-khoan") && (
                <p className="reading">
                  {all("pop." + (area === "chinh-sach" ? "policy" : "terms"))}
                </p>
              )}
          </>
        )}
      </div>
    </main>
  );
}
