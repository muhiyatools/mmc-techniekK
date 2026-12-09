import type { Metadata, Viewport } from "next";
import { figtree } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "MMC Beheer", template: "%s · MMC Beheer" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0e2236", width: "device-width", initialScale: 1, viewportFit: "cover" };

/** Admin root layout (separate from the public site: Dutch only, no site chrome). */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl-NL" className={`${figtree.variable}`}>
      <body className="admin bg-white text-[14px] leading-normal text-ink">{children}</body>
    </html>
  );
}
