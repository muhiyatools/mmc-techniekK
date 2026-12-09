import { EN } from "./i18n-en";

/** Admin UI language. Dutch is the source text (the dictionary is keyed by it); English is looked up. */
export type Lang = "nl" | "en";
export const LANG_COOKIE = "mmc_admin_lang";
export const parseLang = (v: unknown): Lang => (v === "en" ? "en" : "nl");
export const DATE_LOCALE: Record<Lang, string> = { nl: "nl-NL", en: "en-GB" };

export type Vars = Record<string, string | number>;
export type Tr = (nl: string, vars?: Vars) => string;

/** `tr("Dutch text", { n: 3 })`: English when `lang` is "en" and the text is in the dictionary, else the Dutch as written. `{name}` placeholders are filled from `vars`. */
export function makeTr(lang: Lang): Tr {
  return (nl, vars) => {
    const text = lang === "en" ? (EN[nl] ?? nl) : nl;
    return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
  };
}
