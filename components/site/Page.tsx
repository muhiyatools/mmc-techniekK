import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import type { Product } from "@/lib/content/types";
import { href, t, type Locale } from "@/lib/i18n/config";
import { logoSize, opticalSize } from "@/lib/logo-size";
import { getDict } from "@/lib/i18n/ui";
import { breadcrumbs, JsonLd } from "./JsonLd";

export type Crumb = { name: string; path: string };

/** Breadcrumb trail (visible + BreadcrumbList JSON-LD). */
export function Breadcrumbs({ lang, items }: { lang: Locale; items: Crumb[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-[13px] text-graphite">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((c, i) => (
            <li key={c.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i < items.length - 1 ? (
                <Link href={href(lang, c.path)} className="transition-colors hover:text-ink">
                  {c.name}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink">
                  {c.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbs(lang, items)} />
    </>
  );
}

/**
 * Top of an inner page: breadcrumbs, H1, lead, optional actions.
 * With `media` the intro becomes two columns (text left, image or diagram right) on large screens.
 */
export function PageIntro({
  lang,
  crumbs,
  title,
  lead,
  aside,
  children,
  media,
  compactMeta,
  compact,
}: {
  lang: Locale;
  crumbs: Crumb[];
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  /** Image or diagram shown beside the text on lg+, below it on small screens. */
  media?: ReactNode;
  /** Small text on the right of the heading row (e.g. a result count); only without `media`. */
  compactMeta?: ReactNode;
  /** Slim header for list pages: smaller heading, tighter spacing. */
  compact?: boolean;
}) {
  const h1 = <h1 className={compact ? "t-h1 text-[clamp(32px,3.4vw,56px)]" : "t-h1"}>{title}</h1>;
  const leadEl = lead && <p className="t-lead max-w-[620px] 3xl:max-w-[720px]">{lead}</p>;

  if (media) {
    return (
      <section className="page-hero pb-14 pt-6 sm:pb-20 sm:pt-10 lg:pb-24">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 xl:gap-24">
          <div className="flex flex-col gap-6 sm:gap-7">
            <Breadcrumbs lang={lang} items={crumbs} />
            <div className="fade-up flex flex-col gap-5">
              {h1}
              {leadEl}
            </div>
            {aside && (
              <div className="fade-up flex flex-wrap items-center gap-x-6 gap-y-3" style={{ "--d": "140ms" } as React.CSSProperties}>
                {aside}
              </div>
            )}
            {children}
          </div>
          <div className="hero-media min-w-0">{media}</div>
        </div>
      </section>
    );
  }

  return (
    <section className={`page-hero ${compact ? "pb-8 pt-5 sm:pb-12 sm:pt-6" : "pb-12 pt-6 sm:pb-16 sm:pt-10"}`}>
      <div className={`wrap flex flex-col ${compact ? "gap-4" : "gap-6"}`}>
        <Breadcrumbs lang={lang} items={crumbs} />
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div className={`fade-up flex max-w-[820px] flex-col ${compact ? "gap-2" : "gap-4"} 3xl:max-w-[1000px]`}>
            {h1}
            {leadEl}
          </div>
          {(aside || compactMeta) && (
            <div className="fade-up flex flex-col gap-3" style={{ "--d": "120ms" } as React.CSSProperties}>
              {aside}
              {compactMeta}
            </div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

/** Closing call to action on inner pages: deep-blue panel with soft light. */
export function CtaPanel({ lang, title, text, quoteHref, phone, phoneDisplay }: { lang: Locale; title: string; text: string; quoteHref?: string; phone: string; phoneDisplay: string }) {
  const d = getDict(lang);
  return (
    <section className="pb-[var(--section)]">
      <div className="wrap">
        <div className="band-ocean rounded-[24px] px-6 py-10 sm:rounded-[var(--radius-panel)] sm:px-14 sm:py-16" data-reveal>
          <div className="aurora aurora-ocean" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="relative flex flex-wrap items-end justify-between gap-8">
            <div className="flex max-w-[620px] flex-col gap-4">
              <h2 className="t-h2 text-white">{title}</h2>
              <p className="text-[17px] leading-relaxed">{text}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href={quoteHref ?? href(lang, "/offerte")}>{d.cta.quote}</ButtonLink>
              <a href={`tel:${phone}`} className="group inline-flex min-h-11 items-center gap-2.5 font-semibold text-white">
                <span className="grid size-10 place-items-center rounded-full bg-white/12 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)] transition-colors group-hover:bg-action group-hover:text-white">
                  <Icon name="phone" size={17} />
                </span>
                <span className="underline decoration-white/30 underline-offset-4 group-hover:decoration-white">{phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function formatPrice(p: Pick<Product, "price_from" | "price_to">, lang: Locale) {
  const fmt = (n: number) => new Intl.NumberFormat(lang === "nl" ? "nl-NL" : "en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  if (p.price_from && p.price_to) return `${fmt(p.price_from)} – ${fmt(p.price_to)}`;
  if (p.price_from) return `${getDict(lang).catalog.from} ${fmt(p.price_from)}`;
  return null;
}

/** Catalog card: product shot on a soft panel, brand, name, summary, price or "on request". */
export function ProductCard({ lang, product, priority, image = product.media }: { lang: Locale; product: Product; priority?: boolean; image?: Product["media"] }) {
  const d = getDict(lang);
  const price = formatPrice(product, lang);
  const variants = product.variants.length;
  return (
    <Link
      href={href(lang, `/aanbod/${product.slug}`)}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-tile)] border border-mist-deep bg-white shadow-[0_18px_40px_-34px_rgb(30_82_122/0.5)] transition-[border-color,transform,box-shadow] duration-[var(--dur)] ease-[var(--ease-out)] hover:-translate-y-1 hover:border-signal-soft hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[radial-gradient(circle_at_50%_35%,var(--color-white),var(--color-mist)_80%)]">
        {image ? (
          <div className="absolute inset-6 transition-transform duration-[800ms] ease-[var(--ease-out)] group-hover:scale-[1.03]">
            <Photo media={image} lang={lang} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" priority={priority} decorative fit="contain" />
          </div>
        ) : (
          // No product shot yet: a quiet placeholder rather than an empty box.
          <div className="absolute inset-0 grid place-items-center">
            <span className="flex flex-col items-center gap-2.5 px-6 text-center">
              <Icon name={product.service.slug as never} size={26} strokeWidth={1.25} className="text-blue/70" />
              <span className="text-[17px] font-semibold leading-tight text-ink/75">{product.brands[0]?.name ?? product.name}</span>
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
        <span className="flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1">
          {product.brands.length > 0 ? (
            product.brands.map((b) => {
              if (!b.logo_path) return <span key={b.id} className="text-[13px] font-medium text-graphite">{b.name}</span>;
              const size = opticalSize(logoSize(b.logo_path), 1700, 84, 22);
              return <Image key={b.id} src={b.logo_path} alt={b.name} width={size.w * 2} height={size.h * 2} className="opacity-70" style={{ width: size.w, height: "auto" }} />;
            })
          ) : (
            <span className="text-[13px] font-medium text-graphite">{t(product.service.title, lang)}</span>
          )}
        </span>
        <h3 className="text-[17px] font-semibold leading-snug tracking-[-0.01em]">{product.name}</h3>
        <p className="line-clamp-2 text-[15px] leading-relaxed text-slate">{t(product.summary, lang)}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <span className="flex flex-col gap-0.5">
            {price ? <span className="text-[15px] font-semibold text-ink">{price}</span> : <span className="text-[14px] font-medium text-slate">{d.catalog.priceOnRequest}</span>}
            {variants > 1 && (
              <span className="text-[13px] text-graphite">
                {variants} {d.catalog.variants.toLowerCase()}
              </span>
            )}
          </span>
          <span className="go bg-mist text-blue-deep group-hover:-rotate-45">
            <Icon name="arrow" />
          </span>
        </div>
      </div>
    </Link>
  );
}
