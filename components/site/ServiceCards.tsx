import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { SnapRow } from "@/components/ui/SnapRow";
import type { Service } from "@/lib/content/types";
import { href, t, type Locale } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/ui";

/**
 * Home "what we do": one photo card per service, plus a closing advice tile.
 * Swipe row on phones, 2 columns on tablets, 4 on desktop.
 */
export function ServiceCards({ lang, services, links }: { lang: Locale; services: Service[]; links: Record<string, string> }) {
  const d = getDict(lang);

  return (
    <section className="band-sky section-y overflow-hidden" aria-labelledby="services-title">
      <div className="wrap flex flex-col gap-10 sm:gap-14">
        <div className="grid items-end gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="flex flex-col gap-4" data-reveal>
            <p className="t-eyebrow">{d.home.servicesEyebrow}</p>
            <h2 id="services-title" className="t-h2 max-w-[680px]">
              {d.home.servicesTitle}
            </h2>
          </div>
          <div className="flex flex-col items-start gap-3 lg:pb-1" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <p className="max-w-[480px] text-[17px] leading-relaxed text-slate">{d.home.servicesLead}</p>
            <Link href={href(lang, "/aanbod")} className="link-arrow">
              {d.cta.catalog}
              <Icon name="arrow" />
            </Link>
          </div>
        </div>

        <SnapRow label={d.nav.services}>
          {[
            ...services.map((s, i) => (
              <Link
                key={s.slug}
                href={links[s.slug] ?? href(lang, `/diensten/${s.slug}`)}
                className="svc-card group w-full"
                data-reveal
                style={{ "--i": i % 4 } as React.CSSProperties}
              >
                {s.hero ? (
                  <span className="svc-img">
                    <Photo media={s.hero} lang={lang} decorative sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 78vw" />
                  </span>
                ) : (
                  <span className="svc-img svc-noimg" aria-hidden="true">
                    <Icon name={s.slug as never} size={220} />
                  </span>
                )}
                <span className="flex items-start justify-between gap-3">
                  <span className="svc-icon">
                    <Icon name={s.slug as never} size={22} />
                  </span>
                  <span className="svc-arrow" aria-hidden="true">
                    <Icon name="arrow" size={18} />
                  </span>
                </span>
                <span className="flex flex-col gap-3">
                  <span className="svc-bar" aria-hidden="true" />
                  {t(s.kicker, lang) && <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-signal-soft">{t(s.kicker, lang)}</span>}
                  <span className="text-[22px] font-bold leading-[1.15] tracking-[-0.015em] sm:text-[24px]">{t(s.title, lang)}</span>
                  <span className="line-clamp-2 text-[15px] leading-[1.5] text-on-dark">{t(s.summary, lang)}</span>
                </span>
              </Link>
            )),
            <div key="cta" className="svc-cta flex w-full flex-col justify-between gap-8 p-6 sm:p-7" data-reveal style={{ "--i": services.length % 4 } as React.CSSProperties}>
              <span className="grid size-[46px] place-items-center rounded-[14px] bg-white/60 text-blue-deep shadow-[inset_0_0_0_1px_rgb(255_255_255/0.7)]">
                <Icon name="loop" size={22} />
              </span>
              <div className="flex flex-col gap-3">
                <h3 className="text-[22px] font-bold leading-[1.15] tracking-[-0.015em] sm:text-[24px]">{d.home.servicesCardTitle}</h3>
                <p className="text-[15px] leading-[1.55] text-ink/80">{d.home.servicesCardText}</p>
              </div>
              <ButtonLink href={href(lang, "/offerte")} variant="white" size="sm" className="self-start">
                {d.cta.quote}
              </ButtonLink>
            </div>,
          ]}
        </SnapRow>
      </div>
    </section>
  );
}
