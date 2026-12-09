"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useState, useTransition } from "react";
import { DATE_LOCALE, LANG_COOKIE, makeTr, type Lang, type Tr } from "@/lib/admin/i18n";

type Ctx = { lang: Lang; tr: Tr; locale: string };
const LangContext = createContext<Ctx>({ lang: "nl", tr: makeTr("nl"), locale: DATE_LOCALE.nl });

/** Gives client components the admin language the server read from the cookie. */
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, tr: makeTr(lang), locale: DATE_LOCALE[lang] }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/** `const { tr, lang, locale } = useTr()` in any admin client component. */
export const useTr = () => useContext(LangContext);

const writeLangCookie = (lang: Lang) => {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/admin; max-age=31536000; samesite=lax`;
};

/** Compact NL / EN switch: sets the cookie, then re-renders the page on the server without a reload. */
export function LangSwitch({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { lang, tr } = useTr();
  const router = useRouter();
  const [, start] = useTransition();
  const [choice, setChoice] = useState<Lang | null>(null);
  const current = choice ?? lang;

  const pick = (next: Lang) => {
    if (next === current) return;
    setChoice(next);
    writeLangCookie(next);
    start(() => router.refresh());
  };

  return (
    <div role="group" aria-label={tr("Taal")} className={`inline-flex items-center rounded-lg p-0.5 ${tone === "dark" ? "bg-white/10" : "bg-paper"} ${className}`}>
      {(["nl", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={current === l}
          aria-label={l === "nl" ? "Nederlands" : "English"}
          onClick={() => pick(l)}
          className={`t-mono h-7 min-w-9 rounded-md px-2 text-[11px] font-bold uppercase transition-colors ${tone === "dark" ? "text-admin-muted hover:text-white aria-pressed:bg-white aria-pressed:text-ink" : "text-graphite hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
