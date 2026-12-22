"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { getContent } from "@/data/content";
import { localHref, type Lang } from "@/lib/i18n";
import { LangSwitch } from "./LangSwitch";
import { LogoMark } from "./Wordmark";

const T = {
  es: { home: "inicio", sub: "· Dental, Los Ángeles", main: "Principal", mobile: "Móvil", book: "Reservar cita", open: "Abrir menú", close: "Cerrar menú" },
  en: { home: "home", sub: "· Dental, Los Angeles", main: "Main", mobile: "Mobile", book: "Book a visit", open: "Open menu", close: "Close menu" },
};

const tel = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;

export function Header({ lang }: { lang: Lang }) {
  const { clinic, navLinks } = getContent(lang);
  const t = T[lang];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className={`sticky top-0 px-3 pt-3 md:px-5 ${open ? "z-[60]" : "z-40"}`}>
        <div
          className={`mx-auto flex h-16 max-w-[1320px] items-center gap-2 rounded-full border pr-2 pl-5 transition-[background-color,box-shadow,border-color] duration-300 ${
            scrolled || open ? "border-line bg-card/90 shadow-[var(--shadow-soft)] backdrop-blur-md" : "border-transparent bg-transparent"
          }`}
        >
          <Link href={localHref(lang, "/")} className="flex items-center gap-2.5" aria-label={`${clinic.name}, ${t.home}`}>
            <LogoMark className="size-7 text-ink" />
            <span className="text-[15px] font-semibold tracking-[0.16em]">{clinic.name.toUpperCase()}</span>
            <span className="hidden text-[13px] text-mute xl:inline">{t.sub}</span>
          </Link>

          <nav aria-label={t.main} className="mx-auto hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <Link key={l.href} href={localHref(lang, l.href)} className="rounded-full px-4 py-2 text-[14px] text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <LangSwitch lang={lang} className="hidden sm:flex" />
            <a href={tel(clinic.mainPhone)} className="num hidden items-center gap-2 rounded-full px-3 py-2 text-[14px] text-ink-2 hover:text-ink md:flex">
              <Phone className="size-4" strokeWidth={1.6} aria-hidden />
              {clinic.mainPhone}
            </a>
            <Link href={localHref(lang, "/reservar")} className="btn btn-primary group hidden h-12 sm:inline-flex">
              {t.book} <ArrowRight className="arrow size-4" aria-hidden />
            </Link>
            <button
              type="button"
              className="grid size-12 place-items-center rounded-full border border-line bg-card lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.close : t.open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div id="mobile-menu" className="fixed inset-0 z-[55] overflow-y-auto bg-paper pt-24 lg:hidden">
          <div className="glow -top-10 -right-20 size-72" aria-hidden />
          <nav aria-label={t.mobile} className="relative flex min-h-full flex-col px-5">
            {navLinks.map((l, i) => (
              <Link
                key={l.href}
                href={localHref(lang, l.href)}
                onClick={() => setOpen(false)}
                className="rise flex items-baseline justify-between border-b border-line py-4"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <span className="font-display text-[40px] leading-none">{l.label}</span>
                <span className="num text-[12px] text-accent-deep">{l.index}</span>
              </Link>
            ))}
            <div className="mt-6 flex items-center justify-between gap-3">
              <p className="text-[14px] text-mute">{clinic.languages}.</p>
              <LangSwitch lang={lang} />
            </div>
            <div className="mt-auto grid gap-3 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Link href={localHref(lang, "/reservar")} onClick={() => setOpen(false)} className="btn btn-sun h-14 w-full">
                {t.book} <ArrowRight className="arrow size-4" />
              </Link>
              <a href={tel(clinic.mainPhone)} className="btn btn-ghost num h-14 w-full">
                <Phone className="size-4" strokeWidth={1.6} /> {clinic.mainPhone}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
