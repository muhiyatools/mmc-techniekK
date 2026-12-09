import { CertLogos } from "@/components/site/CertLogos";
import type { Review, Settings } from "@/lib/content/types";
import { CountUp } from "@/components/ui/CountUp";
import { t, type Locale } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/ui";

/** Certifications and three facts in a hairline grid. */
export function TrustStrip({ lang, settings, showCerts = true }: { lang: Locale; settings: Settings; showCerts?: boolean }) {
  const d = getDict(lang);
  const years = new Date().getFullYear() - settings.company.founded;
  const cell = "flex flex-col justify-center gap-1.5 border-mist-deep py-5 sm:py-6";
  return (
    <div className={`grid grid-cols-2 rounded-[22px] bg-white/75 px-5 shadow-[inset_0_0_0_1px_var(--color-mist-deep),0_24px_48px_-40px_rgb(30_82_122/0.5)] backdrop-blur-[10px] sm:rounded-[var(--radius-card)] sm:px-7 ${showCerts ? "lg:grid-cols-[1.4fr_1fr_1fr_1fr]" : "lg:grid-cols-3"}`} data-reveal>
      {showCerts && (
      <div className={`${cell} col-span-2 border-b lg:col-span-1 lg:border-b-0 lg:pr-7`}>
        <span className="t-label">{d.trust.certified}</span>
        <CertLogos names={settings.certifications} height={40} className="pt-1" />
      </div>
      )}
      <div className={`${cell} pr-4 ${showCerts ? "lg:border-l lg:px-7" : "lg:pr-7"}`}>
        <span className="t-num text-[26px] leading-none sm:text-[30px]">
          <CountUp value={years} /> {lang === "nl" ? "jaar" : "years"}
        </span>
        <span className="text-sm text-slate">{d.trust.since(settings.company.founded).toLowerCase()}</span>
      </div>
      <div className={`${cell} border-l pl-4 lg:px-7`}>
        <span className="t-num text-[26px] leading-none sm:text-[30px]">{d.trust.own}</span>
        <span className="text-sm text-slate">{d.trust.ownText}</span>
      </div>
      <div className={`${cell} col-span-2 border-t lg:col-span-1 lg:border-l lg:border-t-0 lg:px-7`}>
        <span className="t-label">{d.trust.area}</span>
        <span className="text-[15px] font-medium leading-snug text-ink">{t(settings.area, lang)}</span>
      </div>
    </div>
  );
}

export function Stars({ n, lang }: { n: number; lang: Locale }) {
  return (
    <span className="stars" role="img" aria-label={getDict(lang).stars(n)}>
      {"★".repeat(n)}
    </span>
  );
}

export function ReviewQuote({ review, lang, size = "md" }: { review: Review; lang: Locale; size?: "md" | "lg" }) {
  const initials = review.author
    .split(/\s+/)
    .map((w) => w[0])
    .filter((c) => c && c === c.toUpperCase())
    .slice(0, 2)
    .join("");
  if (size === "lg") {
    return (
      <figure className="relative flex flex-col justify-between gap-10 overflow-hidden rounded-[var(--radius-card)] bg-mist p-7 text-ink shadow-[inset_0_0_0_1px_var(--color-mist-deep)] sm:p-12" data-reveal>
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
          <path d="M8 34c0-8 4-15 12-18l2 4c-4 2-6 5-6 8h6v10H8zm18 0c0-8 4-15 12-18l2 4c-4 2-6 5-6 8h6v10H26z" fill="var(--color-signal)" />
        </svg>
        <blockquote className="text-[clamp(22px,2.6vw,36px)] font-medium leading-[1.25] tracking-[-0.015em]">{t(review.body, lang)}</blockquote>
        <figcaption className="flex items-center gap-4">
          <span className="grid size-[52px] flex-none place-items-center rounded-full bg-sky font-semibold text-blue" aria-hidden="true">
            {initials}
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="font-semibold">{review.author}</span>
            {review.place && <span className="text-[13px] text-graphite">{review.place}</span>}
          </span>
          <span className="ml-auto">
            <Stars n={review.rating} lang={lang} />
          </span>
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className="flex flex-col gap-4 rounded-[var(--radius-tile)] card-soft border p-6 text-ink sm:p-7" data-reveal>
      <Stars n={review.rating} lang={lang} />
      <blockquote className="text-[17px] leading-relaxed">{t(review.body, lang)}</blockquote>
      <figcaption className="text-[13px] text-graphite">
        {review.author}
        {review.place ? ` · ${review.place}` : ""}
      </figcaption>
    </figure>
  );
}
