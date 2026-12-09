"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { CatalogCategory } from "@/lib/catalog";
import { useFocusTrap } from "@/lib/hooks/useFocusTrap";
import { href, type Locale } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n/ui";

export type CatalogItem = {
  slug: string;
  name: string;
  service: string;
  brands: string[];
  priceFrom: number | null;
  priceTo: number | null;
  card: ReactNode;
};
export type BrandOption = { id: string; label: string; logo: string | null; colour: string | null; w: number; h: number };
export type PriceBounds = { min: number; max: number; step: number };

type Sort = "" | "prijs-op" | "prijs-af" | "naam";
const SORTS: Sort[] = ["", "prijs-op", "prijs-af", "naam"];

type Filters = { q: string; categorie: string; merk: string[]; min: number | null; max: number | null; onRequest: boolean; sort: Sort };

const num = (v: string | null) => {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function read(params: URLSearchParams): Filters {
  const sort = (params.get("sort") ?? "") as Sort;
  const min = num(params.get("min"));
  const max = num(params.get("max"));
  const ranged = min !== null || max !== null;
  return {
    q: (params.get("q") ?? "").trim(),
    categorie: params.get("categorie") ?? "",
    merk: (params.get("merk") ?? "").split(",").filter(Boolean),
    min,
    max,
    // Without a price range there is nothing to include or exclude: everything shows.
    onRequest: ranged ? params.get("opaanvraag") === "1" : true,
    sort: SORTS.includes(sort) ? sort : "",
  };
}

/** Lowercase, accents stripped: "Mitsubishi Électric" matches "mitsubishi electric". */
const norm = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Catalog with filters in the URL: ?q=…&categorie=…&merk=a,b&min=…&max=…&opaanvraag=1&sort=… */
export function CatalogGrid({
  lang,
  items,
  categories,
  brands,
  priceBounds,
}: {
  lang: Locale;
  items: CatalogItem[];
  categories: CatalogCategory[];
  brands: BrandOption[];
  priceBounds: PriceBounds | null;
}) {
  const d = getDict(lang);
  const c = d.catalog;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const f = useMemo(() => read(new URLSearchParams(params.toString())), [params]);
  const [sheet, setSheet] = useState(false);
  const sheetButton = useRef<HTMLButtonElement>(null);

  /** Change the URL without scrolling; empty values are removed. */
  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      if ("categorie" in patch) next.delete("merk");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  const category = categories.find((x) => x.slug === f.categorie);
  const advice = category && category.count === 0;
  const visibleCategories = categories.filter((x) => x.count > 0);
  const brandOptions = brands.filter((b) => !f.categorie || items.some((i) => i.service === f.categorie && i.brands.includes(b.id)));

  const shown = useMemo(() => {
    const lo = f.min ?? priceBounds?.min ?? 0;
    const hi = f.max ?? priceBounds?.max ?? Infinity;
    const ranged = f.min !== null || f.max !== null;
    const words = norm(f.q).split(/\s+/).filter(Boolean);
    const haystack = (item: CatalogItem) =>
      norm([item.name, categories.find((x) => x.slug === item.service)?.label ?? "", ...item.brands.map((id) => brands.find((b) => b.id === id)?.label ?? id)].join(" "));
    const list = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        if (words.length) {
          const text = haystack(item);
          if (!words.every((w) => text.includes(w))) return false;
        }
        if (f.categorie && item.service !== f.categorie) return false;
        if (f.merk.length && !item.brands.some((b) => f.merk.includes(b))) return false;
        if (ranged) {
          if (item.priceFrom === null) return f.onRequest;
          const top = item.priceTo ?? item.priceFrom;
          return top >= lo && item.priceFrom <= hi;
        }
        return true;
      });
    const price = (i: CatalogItem, dir: 1 | -1) => (i.priceFrom === null ? Infinity : i.priceFrom * dir);
    if (f.sort === "prijs-op") list.sort((a, b) => price(a.item, 1) - price(b.item, 1) || a.index - b.index);
    else if (f.sort === "prijs-af") list.sort((a, b) => (a.item.priceFrom === null ? 1 : b.item.priceFrom === null ? -1 : b.item.priceFrom - a.item.priceFrom) || a.index - b.index);
    else if (f.sort === "naam") list.sort((a, b) => a.item.name.localeCompare(b.item.name, lang));
    return list.map((x) => x.item);
  }, [items, f, priceBounds, lang, categories, brands]);

  const ranged = f.min !== null || f.max !== null;
  const fmt = useMemo(() => new Intl.NumberFormat(lang === "nl" ? "nl-NL" : "en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }), [lang]);

  // Active filters, as removable chips.
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (f.q) chips.push({ key: "q", label: c.searchChip(f.q), remove: () => update({ q: null }) });
  if (category) chips.push({ key: "c", label: category.label, remove: () => update({ categorie: null }) });
  for (const id of f.merk) {
    const b = brands.find((x) => x.id === id);
    chips.push({ key: `m-${id}`, label: b?.label ?? id, remove: () => update({ merk: f.merk.filter((x) => x !== id).join(",") || null }) });
  }
  if (ranged && priceBounds) {
    const a = fmt.format(f.min ?? priceBounds.min);
    const z = fmt.format(f.max ?? priceBounds.max);
    chips.push({ key: "p", label: c.priceRange(a, z), remove: () => update({ min: null, max: null, opaanvraag: null }) });
  }
  const clearAll = () => router.replace(f.sort ? `${pathname}?sort=${f.sort}` : pathname, { scroll: false });
  // The sheet's badge counts what lives inside the sheet; the search box is outside it on small screens.
  const sheetCount = chips.filter((x) => x.key !== "q").length;

  const panel = (idPrefix: string) => (
    <FilterPanel
      lang={lang}
      idPrefix={idPrefix}
      f={f}
      categories={visibleCategories}
      brands={brandOptions}
      items={items}
      priceBounds={priceBounds}
      fmt={fmt}
      update={update}
    />
  );

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {/* Search sits above everything: the filters and the results. */}
      <div className="lg:max-w-[min(640px,50%)]">
        <SearchBox lang={lang} value={f.q} onSearch={(q) => update({ q: q || null })} />
      </div>
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 3xl:grid-cols-[290px_minmax(0,1fr)] 3xl:gap-16">
      {/* Sidebar (desktop): quiet filter groups straight on the page, no frame and no inner scroll. */}
      <aside aria-label={c.filtersTitle} className="hidden lg:block">
        <div className="filter-card">{panel("side")}</div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-[14px] font-medium text-slate" aria-live="polite">
            {c.count(advice ? 0 : shown.length)}
          </p>
          <div className="flex items-center gap-3">
            <button ref={sheetButton} type="button" className="chip lg:hidden" onClick={() => setSheet(true)} aria-haspopup="dialog">
              <Icon name="settings" size={16} />
              {c.filtersOpen(sheetCount)}
            </button>
            <label className="flex items-center gap-2">
              <span className="hidden text-[14px] text-graphite sm:inline">{c.sort}</span>
              <select
                className="input !h-11 !w-auto !rounded-full !py-0 !pl-4 text-[15px] font-medium"
                aria-label={c.sort}
                value={f.sort}
                onChange={(e) => update({ sort: e.target.value || null })}
              >
                <option value="">{c.sortRelevance}</option>
                <option value="prijs-op">{c.sortPriceAsc}</option>
                <option value="prijs-af">{c.sortPriceDesc}</option>
                <option value="naam">{c.sortName}</option>
              </select>
            </label>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="flex flex-wrap items-center gap-2" aria-label={c.activeFilters}>
            {chips.map((chip) => (
              <li key={chip.key}>
                <button type="button" className="chip !min-h-9 !pl-4 !pr-3 text-[14px]" aria-label={c.removeFilter(chip.label)} onClick={chip.remove}>
                  {chip.label}
                  <Icon name="close" size={14} />
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="link-arrow !min-h-9 px-2 text-[14px]" onClick={clearAll}>
                {c.clearAll}
              </button>
            </li>
          </ul>
        )}

        {advice && category ? (
          // A category without models yet is not a dead end: it hands over to advice.
          <div className="flex max-w-[720px] flex-col items-start gap-5 rounded-[var(--radius-tile)] bg-mist p-6 sm:p-9">
            <h2 className="t-h3 text-[22px] sm:text-[26px]">{c.adviseTitle(category.label)}</h2>
            <p className="text-[16px] leading-relaxed text-slate">{c.adviseText}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
              <ButtonLink href={`${href(lang, "/offerte")}?dienst=${category.slug}`}>{c.advisePrimary}</ButtonLink>
              <Link href={href(lang, `/diensten/${category.slug}`)} className="link-arrow">
                {c.adviseSecondary(category.label)}
                <Icon name="arrow" />
              </Link>
            </div>
          </div>
        ) : shown.length === 0 ? (
          <div className="panel-mist flex flex-col items-start gap-4 rounded-[var(--radius-tile)] p-8">
            <p className="text-slate">{c.empty}</p>
            <button type="button" className="chip" onClick={clearAll}>
              {c.reset}
            </button>
          </div>
        ) : (
          <ul key={`${f.q}|${f.categorie}|${f.merk.join()}|${f.min}|${f.max}|${f.onRequest}|${f.sort}`} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
            {shown.map((i, n) => (
              <li key={i.slug} className="fade-up" style={{ "--d": `${Math.min(n, 8) * 50}ms` } as React.CSSProperties}>
                {i.card}
              </li>
            ))}
          </ul>
        )}
      </div>

      {sheet && (
        <Sheet
          title={c.filtersTitle}
          closeLabel={c.closeFilters}
          onClose={() => {
            setSheet(false);
            sheetButton.current?.focus();
          }}
          footer={
            <button
              type="button"
              className="btn btn-primary w-full justify-center"
              onClick={() => {
                setSheet(false);
                sheetButton.current?.focus();
              }}
            >
              {c.showResults(advice ? 0 : shown.length)}
            </button>
          }
        >
          {panel("sheet")}
        </Sheet>
      )}
    </div>
    </div>
  );
}

/** Search field; the URL updates once typing pauses, so every keystroke is not a navigation. */
function SearchBox({ lang, value, onSearch }: { lang: Locale; value: string; onSearch: (q: string) => void }) {
  const c = getDict(lang).catalog;
  const [q, setQ] = useState(value);
  // Follow the URL when the search changes elsewhere (chip removed, "clear all"), without remounting
  // the field, so typing never loses focus. The last value we pushed is not an outside change.
  const [seen, setSeen] = useState(value);
  const [pushed, setPushed] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value !== pushed) {
      setQ(value);
      setPushed(value);
    }
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  useEffect(() => () => clearTimeout(timer.current), []);
  const push = (v: string, now = false) => {
    clearTimeout(timer.current);
    const send = () => {
      setPushed(v.trim());
      onSearch(v.trim());
    };
    if (now) send();
    else timer.current = setTimeout(send, 300);
  };
  return (
    <form
      role="search"
      className="search-box"
      onSubmit={(e) => {
        e.preventDefault();
        push(q, true);
      }}
    >
      <label htmlFor={id} className="sr-only">
        {c.searchLabel}
      </label>
      <Icon name="search" size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blue" />
      <input
        id={id}
        type="search"
        inputMode="search"
        autoComplete="off"
        enterKeyHint="search"
        placeholder={c.search}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          push(e.target.value);
        }}
        className="input !h-[52px] !rounded-full !pl-12 !pr-12"
      />
      {q && (
        <button
          type="button"
          aria-label={c.clearSearch}
          onClick={() => {
            setQ("");
            push("", true);
          }}
          className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-mist text-blue-deep transition-colors hover:bg-action hover:text-white"
        >
          <Icon name="close" size={15} />
        </button>
      )}
    </form>
  );
}

/** Bottom sheet with a focus trap, Esc to close, and safe-area padding. */
function Sheet({ title, closeLabel, onClose, footer, children }: { title: string; closeLabel: string; onClose: () => void; footer: ReactNode; children: ReactNode }) {
  const ref = useFocusTrap<HTMLDivElement>(true, onClose);
  const titleId = useId();
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="sheet-backdrop absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="sheet absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[var(--radius-panel)] bg-white shadow-[var(--shadow-sheet)] outline-none"
      >
        <div className="flex flex-none items-center justify-between px-5 pb-2 pt-5 sm:px-8">
          <h2 id={titleId} className="t-h3 text-[22px]">
            {title}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={closeLabel} data-autofocus>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-8">{children}</div>
        <div className="flex-none border-t border-line bg-white px-5 pb-[calc(16px+var(--safe-bottom))] pt-4 sm:px-8">{footer}</div>
      </div>
    </div>
  );
}

function FilterPanel({
  lang,
  idPrefix,
  f,
  categories,
  brands,
  items,
  priceBounds,
  fmt,
  update,
}: {
  lang: Locale;
  idPrefix: string;
  f: Filters;
  categories: CatalogCategory[];
  brands: BrandOption[];
  items: CatalogItem[];
  priceBounds: PriceBounds | null;
  fmt: Intl.NumberFormat;
  update: (patch: Record<string, string | null>) => void;
}) {
  const c = getDict(lang).catalog;
  const total = items.length;
  const toggleBrand = (id: string) => {
    const next = f.merk.includes(id) ? f.merk.filter((x) => x !== id) : [...f.merk, id];
    update({ merk: next.join(",") || null });
  };
  const rowBase =
    "group/row flex min-h-12 w-full items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4 text-left text-[15px] font-medium text-slate transition-[background-color,box-shadow,color] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-white/70 hover:text-ink";
  const rowOn = "!bg-white !text-ink shadow-[0_10px_24px_-18px_rgb(30_82_122/0.6)]";
  const dot = (on: boolean) =>
    `grid size-9 flex-none place-items-center rounded-full transition-colors duration-[var(--dur-fast)] ${on ? "bg-action text-white" : "bg-mist text-action group-hover/row:bg-tide"}`;

  return (
    <div className="flex flex-col gap-9">
      {/* Category */}
      <fieldset className="flex flex-col gap-1">
        <legend className="t-label mb-3">{c.service}</legend>
        <button type="button" className={`${rowBase} ${!f.categorie ? rowOn : ""}`} aria-pressed={!f.categorie} onClick={() => update({ categorie: null })}>
          <span className={dot(!f.categorie)}>
            <Icon name="grid" size={17} />
          </span>
          <span className="flex-1">{c.allCategories}</span>
          <span className="text-[13px] tabular-nums text-graphite">{total}</span>
        </button>
        {categories.map((cat) => {
          const on = f.categorie === cat.slug;
          return (
            <button key={cat.slug} type="button" className={`${rowBase} ${on ? rowOn : ""}`} aria-pressed={on} onClick={() => update({ categorie: on ? null : cat.slug })}>
              <span className={dot(on)}>
                <Icon name={cat.slug as IconName} size={17} />
              </span>
              <span className="flex-1">{cat.label}</span>
              <span className="text-[13px] tabular-nums text-graphite">{cat.count}</span>
            </button>
          );
        })}
      </fieldset>

      {/* Brand */}
      {brands.length > 1 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="t-label mb-3">{c.brand}</legend>
          <div className="grid grid-cols-3 gap-2">
            {brands.map((b) => {
              const on = f.merk.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={b.label}
                  title={b.label}
                  onClick={() => toggleBrand(b.id)}
                  className={`group grid h-16 place-items-center rounded-[var(--radius-sm)] bg-white px-2 transition-[box-shadow,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-16px_rgb(30_82_122/0.6)] ${
                    on ? "shadow-[inset_0_0_0_2px_var(--color-action)]" : "shadow-[0_8px_20px_-18px_rgb(30_82_122/0.6)]"
                  }`}
                >
                  {b.logo ? (
                    <span className="relative inline-flex max-w-full">
                      <Image
                        src={b.logo}
                        alt=""
                        width={b.w * 2}
                        height={b.h * 2}
                        className={`transition-opacity duration-[var(--dur)] ${b.colour ? (on ? "opacity-0" : "opacity-60 group-hover:opacity-0") : on ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`}
                        style={{ width: b.w, height: "auto", maxWidth: "100%" }}
                      />
                      {b.colour && (
                        <Image
                          src={b.colour}
                          alt=""
                          width={b.w * 2}
                          height={b.h * 2}
                          className={`absolute inset-0 size-full object-contain transition-opacity duration-[var(--dur)] ${on ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                        />
                      )}
                    </span>
                  ) : (
                    <span className="text-center text-[11px] font-medium leading-tight text-slate">{b.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Price: always below the brands. */}
      {priceBounds && (
        <PriceSlider
          key={`${priceBounds.min}-${priceBounds.max}-${f.min}-${f.max}-${f.onRequest}`}
          idPrefix={idPrefix}
          lang={lang}
          bounds={priceBounds}
          min={f.min ?? priceBounds.min}
          max={f.max ?? priceBounds.max}
          onRequest={f.onRequest}
          ranged={f.min !== null || f.max !== null}
          fmt={fmt}
          update={update}
        />
      )}
    </div>
  );
}

/** Two native range inputs on one track. The URL is updated once the thumbs rest. */
function PriceSlider({
  idPrefix,
  lang,
  bounds,
  min,
  max,
  onRequest,
  ranged,
  fmt,
  update,
}: {
  idPrefix: string;
  lang: Locale;
  bounds: PriceBounds;
  min: number;
  max: number;
  onRequest: boolean;
  ranged: boolean;
  fmt: Intl.NumberFormat;
  update: (patch: Record<string, string | null>) => void;
}) {
  const c = getDict(lang).catalog;
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const [checked, setChecked] = useState(onRequest);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const span = bounds.max - bounds.min || 1;
  const pct = (v: number) => ((v - bounds.min) / span) * 100;

  const commit = (a: number, b: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const full = a <= bounds.min && b >= bounds.max;
      update(full ? { min: null, max: null, opaanvraag: null } : { min: String(a), max: String(b), opaanvraag: onRequest || !ranged ? "1" : null });
    }, 250);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const toggleId = `${idPrefix}-onrequest`;
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="t-label mb-3">{c.priceTitle}</legend>
      <p className="t-num text-[17px] tabular-nums" aria-live="polite">
        {fmt.format(lo)} <span className="text-graphite">–</span> {fmt.format(hi)}
      </p>
      <div className="range-dual">
        <div className="track">
          <div className="fill" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        </div>
        <input
          type="range"
          aria-label={c.priceMin}
          aria-valuetext={fmt.format(lo)}
          min={bounds.min}
          max={bounds.max}
          step={bounds.step}
          value={lo}
          onChange={(e) => {
            const v = Math.min(Number(e.target.value), hi - bounds.step);
            setLo(v);
            commit(v, hi);
          }}
        />
        <input
          type="range"
          aria-label={c.priceMax}
          aria-valuetext={fmt.format(hi)}
          min={bounds.min}
          max={bounds.max}
          step={bounds.step}
          value={hi}
          onChange={(e) => {
            const v = Math.max(Number(e.target.value), lo + bounds.step);
            setHi(v);
            commit(lo, v);
          }}
        />
      </div>
      <label htmlFor={toggleId} className={`flex items-start gap-3 ${ranged ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}>
        <input
          id={toggleId}
          type="checkbox"
          className="mt-0.5 size-5 flex-none accent-blue"
          checked={checked}
          disabled={!ranged}
          onChange={(e) => {
            setChecked(e.target.checked);
            update({ opaanvraag: e.target.checked ? "1" : null });
          }}
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-medium">{c.priceToggle}</span>
          <span className="text-[13px] leading-snug text-graphite">{c.priceToggleHint}</span>
        </span>
      </label>
    </fieldset>
  );
}
