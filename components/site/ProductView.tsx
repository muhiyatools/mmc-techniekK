"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import type { Media } from "@/lib/content/types";
import type { Locale } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/ui";

/**
 * Product gallery: one large image with previous/next arrows, a counter, keyboard
 * arrows and swipe on touch; thumbnails below jump straight to an image.
 */
export function ProductGallery({ lang, images, name }: { lang: Locale; images: Media[]; name: string }) {
  const d = getDict(lang);
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const start = useRef<{ x: number; y: number } | null>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const count = images.length;
  const current = images[active];

  const go = (next: number, direction: 1 | -1) => {
    if (count < 2) return;
    const i = (next + count) % count;
    setDir(direction);
    setActive(i);
    // Keep the active thumbnail in view when the strip scrolls sideways.
    thumbs.current?.children[i]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  if (!current) {
    return <div className="aspect-square rounded-[var(--radius-card)] bg-paper" aria-hidden="true" />;
  }
  const multi = count > 1;

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={name}
        tabIndex={multi ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1, 1);
          if (e.key === "ArrowLeft") go(active - 1, -1);
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = start.current;
          start.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }}
        className="gallery group/gal relative aspect-square touch-pan-y lg:aspect-[5/4] overflow-hidden rounded-[var(--radius-card)] border border-mist-deep bg-[radial-gradient(circle_at_50%_40%,var(--color-white),var(--color-paper)_75%)]"
      >
        <div key={current.id} className={`absolute inset-8 sm:inset-12 ${dir === 1 ? "slide-in-next" : "slide-in-prev"}`} aria-live="polite">
          <Photo media={current} lang={lang} sizes="(min-width: 1024px) 50vw, 100vw" priority={active === 0} fit="contain" quality={80} />
        </div>
        {multi && (
          <>
            <button type="button" onClick={() => go(active - 1, -1)} aria-label={d.catalog.prevImage} className="gallery-arrow left-3 sm:left-4">
              <Icon name="arrowLeft" size={20} />
            </button>
            <button type="button" onClick={() => go(active + 1, 1)} aria-label={d.catalog.nextImage} className="gallery-arrow right-3 sm:right-4">
              <Icon name="arrow" size={20} />
            </button>
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/85 px-3 py-1 text-[13px] font-semibold tabular-nums text-ink shadow-[inset_0_0_0_1px_var(--color-mist-deep)] backdrop-blur-sm sm:bottom-4">
              <span className="sr-only">{d.catalog.imageOf(active + 1, count)}</span>
              <span aria-hidden="true">
                {active + 1} / {count}
              </span>
            </span>
          </>
        )}
      </div>
      {multi && (
        <ul ref={thumbs} className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={name}>
          {images.map((m, i) => (
            <li key={m.id} className="flex-none">
              <button
                type="button"
                onClick={() => go(i, i >= active ? 1 : -1)}
                aria-current={i === active}
                aria-label={d.catalog.imageOf(i + 1, count)}
                className={`relative block size-[72px] overflow-hidden rounded-[var(--radius-sm)] border bg-white transition-[border-color,box-shadow,transform] duration-[var(--dur-fast)] sm:size-20 ${
                  i === active ? "border-signal shadow-[0_0_0_3px_var(--color-mist)]" : "border-line hover:-translate-y-0.5 hover:border-signal-soft"
                }`}
              >
                <span className="absolute inset-2">
                  <Photo media={m} lang={lang} sizes="80px" decorative fit="contain" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Variant picker that carries the choice into the quote link. */
export function VariantPicker({ lang, variants, quoteHref }: { lang: Locale; variants: string[]; quoteHref: string }) {
  const d = getDict(lang);
  const [variant, setVariant] = useState<string | null>(variants.length === 1 ? variants[0] : null);
  const url = variant ? `${quoteHref}&variant=${encodeURIComponent(variant)}` : quoteHref;
  return (
    <div className="flex flex-col gap-6">
      {variants.length > 0 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-[14px] font-semibold text-ink">{d.catalog.variants}</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button key={v} type="button" className="chip" aria-pressed={variant === v} onClick={() => setVariant(variant === v ? null : v)}>
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <a href={url} className="btn btn-primary self-start">
        <span>{d.cta.quoteForProduct}</span>
        <span className="knob">
          <Icon name="arrow" />
        </span>
      </a>
    </div>
  );
}
