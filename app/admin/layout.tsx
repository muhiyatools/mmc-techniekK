import type { Metadata, Viewport } from "next";
import { LangProvider } from "@/components/admin/Lang";
import { getLang } from "@/lib/admin/lang";
import { figtree } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "MMC Beheer", template: "%s · MMC Beheer" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0e2236", width: "device-width", initialScale: 1, viewportFit: "cover" };

/** Admin root layout (separate from the public site: no site chrome). Dutch or English, from the `mmc_admin_lang` cookie. */
export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang === "en" ? "en-GB" : "nl-NL"} className={`${figtree.variable}`}>
      <body className="admin bg-white text-[14px] leading-normal text-ink">
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
