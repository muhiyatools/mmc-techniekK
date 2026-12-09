import { Figtree } from "next/font/google";

/**
 * The one Figtree instance, shared by the site and admin root layouts.
 * Declaring it in each layout made Turbopack emit the same font module twice,
 * which intermittently failed the build ("next/font/google queries have exactly one entry").
 */
export const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree", display: "swap" });
