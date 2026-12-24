import type { Metadata, Viewport } from "next";
import { El_Messiri, IBM_Plex_Sans_Arabic, Noto_Sans_Bengali, Noto_Sans_Ethiopic } from "next/font/google";
import { LangProvider } from "../components/Lang";
import "./globals.css";
// Fonts are downloaded at build time and served from this site, so visitors never contact Google.
const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-body" });
const display = El_Messiri({ subsets: ["arabic", "latin"], variable: "--font-display" });
// Loaded only when Amharic or Bengali text is shown; not every phone has these scripts.
const amharic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-am", preload: false });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bn", preload: false });
export const metadata: Metadata = {
  title: "نسخة التقييم الداخلي | شركة قمة الاختيار للاستقدام",
  robots: { index: false, follow: false },
  description: "شركة قمة الاختيار للاستقدام — حلول استقدام متكاملة وتجربة رقمية متطورة.",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#10213f" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl" className={`${body.variable} ${display.variable} ${amharic.variable} ${bengali.variable}`}>
    {/* Credentials are required because deploy previews sit behind the team login. */}
    <head><link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" /></head>
    <body><LangProvider>{children}</LangProvider></body>
  </html>;
}
