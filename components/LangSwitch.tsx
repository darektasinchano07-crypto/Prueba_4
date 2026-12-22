"use client";

import { usePathname } from "next/navigation";
import { switchHref, type Lang } from "@/lib/i18n";

/** Selector ES/EN: lleva a la misma página (con su búsqueda y ancla) en el otro idioma. */
export function LangSwitch({ lang, className = "" }: { lang: Lang; className?: string }) {
  const pathname = usePathname() ?? "/";
  return (
    <div role="group" aria-label={lang === "en" ? "Language" : "Idioma"} className={`flex items-center rounded-full bg-paper-2 p-1 text-[12px] font-medium ${className}`}>
      {(["es", "en"] as const).map((l) => {
        const active = l === lang;
        const href = switchHref(l, pathname);
        return (
          <a
            key={l}
            href={href}
            hrefLang={l}
            lang={l}
            aria-current={active ? "true" : undefined}
            aria-label={l === "es" ? "Ver en español" : "View in English"}
            onClick={(e) => {
              if (active) return e.preventDefault();
              e.preventDefault();
              window.location.assign(switchHref(l, window.location.pathname, window.location.search + window.location.hash));
            }}
            className={`grid h-8 min-w-9 place-items-center rounded-full px-2 uppercase transition-colors ${active ? "bg-card text-ink shadow-[var(--shadow-soft)]" : "text-mute hover:text-ink"}`}
          >
            {l}
          </a>
        );
      })}
    </div>
  );
}
