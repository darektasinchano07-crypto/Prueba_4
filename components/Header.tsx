"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { clinic, navLinks } from "@/data/clinic";
import { LogoMark } from "./Wordmark";

export function Header() {
  const [open, setOpen] = useState(false);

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
    <header className={`sticky top-0 border-b border-line bg-paper ${open ? "z-[60]" : "z-40"}`}>
      <div className="frame flex h-16 items-stretch">
        <Link href="/" className="flex items-center gap-3 border-r border-line px-5 md:px-6" aria-label={`${clinic.name}, inicio`}>
          <LogoMark />
          <span className="text-[15px] font-semibold tracking-[0.18em]">{clinic.name.toUpperCase()}</span>
          <span className="label hidden text-mute xl:inline">Clínica dental · {clinic.city}</span>
        </Link>

        <nav aria-label="Principal" className="hidden flex-1 items-center gap-7 px-8 lg:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="text-[14px] text-ink-2 transition-colors hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-stretch">
          <a href={`tel:${clinic.mainPhone.replace(/\s/g, "")}`} className="num hidden items-center gap-2 border-l border-line px-6 text-[14px] md:flex">
            <Phone className="size-4" strokeWidth={1.5} aria-hidden />
            {clinic.mainPhone}
          </a>
          <Link
            href="/reservar"
            className="group hidden items-center gap-3 bg-ink px-6 text-[14px] font-medium text-paper transition-colors hover:bg-accent sm:flex"
          >
            Reservar cita
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <button
            type="button"
            className="flex w-16 items-center justify-center border-l border-line lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-paper lg:hidden">
          <nav aria-label="Móvil" className="frame flex min-h-full flex-col">
            {navLinks.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rise flex items-baseline justify-between border-b border-line px-5 py-5"
                style={{ animationDelay: `${i * 30}ms` }}
              >
                <span className="font-display text-[36px] leading-none">{l.label}</span>
                <span className="label num text-mute">{l.index}</span>
              </Link>
            ))}
            <div className="mt-auto grid gap-3 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <Link href="/reservar" onClick={() => setOpen(false)} className="btn btn-primary h-14 w-full">
                Reservar cita <ArrowRight className="arrow size-4" />
              </Link>
              <a href={`tel:${clinic.mainPhone.replace(/\s/g, "")}`} className="btn btn-ghost num h-14 w-full">
                <Phone className="size-4" strokeWidth={1.5} /> {clinic.mainPhone}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
