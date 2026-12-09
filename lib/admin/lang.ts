import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { DATE_LOCALE, LANG_COOKIE, makeTr, parseLang } from "./i18n";

/** The admin language of this request (cookie `mmc_admin_lang`, default Dutch). */
export const getLang = cache(async () => parseLang((await cookies()).get(LANG_COOKIE)?.value));

/** Translator + language + date locale for server components, actions and route handlers. */
export async function getTr() {
  const lang = await getLang();
  return { lang, tr: makeTr(lang), locale: DATE_LOCALE[lang] };
}

/** For `export const generateMetadata = () => adminTitle("Dashboard")`. */
export async function adminTitle(nl: string) {
  const { tr } = await getTr();
  return { title: tr(nl) };
}
