import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "@/app/globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Assistant } from "@/components/Assistant";
import { clinic } from "@/data/clinic";
import { htmlLang, type Lang } from "@/lib/i18n";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const META: Record<Lang, Metadata> = {
  es: {
    title: `${clinic.name} — Clínica dental en Los Ángeles`,
    description:
      "Clínica dental bilingüe en Los Ángeles: Silver Lake, Santa Monica y West Hollywood. Precios claros, seguros PPO, financiación y cita online en 5 pasos.",
  },
  en: {
    title: `${clinic.name} — Dental clinic in Los Angeles`,
    description:
      "Bilingual dental clinic in Los Angeles: Silver Lake, Santa Monica and West Hollywood. Clear prices, PPO insurance, financing and online booking in 5 steps.",
  },
};

export function shellMetadata(lang: Lang): Metadata {
  return {
    ...META[lang],
    alternates: { languages: { "es-US": "/", "en-US": "/en" } },
  };
}

export const viewport: Viewport = {
  themeColor: "#f4f8f9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** html/body comunes a los dos layouts raíz (español en "/", inglés en "/en"). */
export function SiteShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={htmlLang[lang]} suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        {/* Activa las animaciones de aparición solo si hay JS */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
          {lang === "en" ? "Skip to content" : "Saltar al contenido"}
        </a>
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <Assistant lang={lang} />
      </body>
    </html>
  );
}
