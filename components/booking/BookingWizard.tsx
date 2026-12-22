"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Copy, Download, MessageCircle, RotateCcw } from "lucide-react";
import type { Weekday } from "@/data/clinic";
import { findDentist, findLocation, findService, formatPrice, formatTime, getContent } from "@/data/content";
import type { Lang } from "@/lib/i18n";
import {
  stepsFor,
  cancelBooking,
  dayHasAvailability,
  dentistsFor,
  emptyDraft,
  formatLongDate,
  fromISODate,
  getAvailability,
  BookingError,
  getStoredBookings,
  googleCalendarUrl,
  icsDataUrl,
  locationsFor,
  removeBooking,
  submitBooking,
  upcomingDays,
  validatePatient,
  whatsappUrl,
  type Booking,
  type BookingDraft,
} from "@/lib/booking";

type Props = { lang?: Lang; initialService?: string; initialDentist?: string; initialLocation?: string };

const T = {
  es: {
    serverFail: "No se pudo confirmar la cita. Llámanos y te ayudamos.",
    s0: "¿Qué necesitas?",
    s0hint: "Si no lo tienes claro, elige primera visita: te orientamos sin compromiso.",
    service: "Servicio",
    from: "desde",
    s1: "¿Con quién?",
    s1hint: (svc: string) => `Especialistas para ${svc.toLowerCase()}.`,
    dentist: "Dentista",
    anyTitle: "Primer dentista disponible",
    anyHint: "Más huecos y antes. Recomendado.",
    years: "años",
    s2: "¿Cuándo y dónde?",
    s2hint: "Los huecos se actualizan al cambiar de sede o de día.",
    office: "Sede",
    day: "Día",
    noSlots: ", sin huecos",
    time: "Hora",
    pickDay: "Elige un día para ver las horas libres.",
    s3: "Tus datos",
    s3hint: "Solo para confirmar la cita. No creamos cuenta.",
    name: "Nombre y apellidos",
    phone: "Teléfono móvil",
    email: "Email",
    emailPh: "tu@email.com",
    notes: "Motivo o comentarios (opcional)",
    notesPh: "Ej.: me sangran las encías al cepillarme",
    notesHint: "Solo lo necesario para preparar la visita; los detalles médicos, mejor en consulta.",
    firstTime: "Es mi primera vez en Alvea",
    consentA: "Acepto el tratamiento de mis datos para gestionar la cita, según la",
    privacy: "política de privacidad [PENDIENTE]",
    consentReq: "Necesario para reservar.",
    honeypot: "Deja este campo vacío",
    s4: "Cita confirmada",
    s4hint: "Te hemos enviado los detalles por email y SMS.",
    allSet: (n: string) => `Todo listo, ${n}.`,
    date: "Fecha",
    pro: "Profesional",
    tips: ["Llega 10 minutos antes con una identificación con foto y tu tarjeta del seguro.", "Si tomas medicación, trae la lista.", "Para cambiar o cancelar, usa «Mis citas» o llama a la sede."],
    again: "Reservar otra cita",
    back: "Atrás",
    stepOf: (a: number, b: number) => `Paso ${a} de ${b}`,
    confirming: "Confirmando…",
    confirm: "Confirmar cita",
    next: "Continuar",
    summaryAria: "Resumen de la cita",
    yours: "Tu cita",
    confirmed: "Confirmada",
    draft: "Borrador",
    codeLabel: "Código de cita",
    copy: "Copiar código",
    anyShort: "Primero disponible",
    duration: "Duración",
    fromCap: "Desde",
    perMonth: "/mes",
    or: "o",
    gcal: "Añadir a Google Calendar",
    ics: "Descargar .ics (Apple, Outlook)",
    wa: "Confirmar por WhatsApp",
    policy: "Cancelación gratuita hasta 24 h antes. El precio final se confirma tras la valoración.",
    mine: "Mis citas en este dispositivo",
    status: { confirmada: "confirmada", cancelada: "cancelada" },
    cancel: "Cancelar",
    confirmCancel: (c: string) => `¿Cancelar la cita ${c}?`,
    remove: "Quitar de la lista",
    icsName: "cita",
  },
  en: {
    serverFail: "We couldn't confirm the appointment. Call us and we'll help.",
    s0: "What do you need?",
    s0hint: "Not sure? Choose a first visit and we'll guide you, no strings attached.",
    service: "Service",
    from: "from",
    s1: "With whom?",
    s1hint: (svc: string) => `Specialists for ${svc.toLowerCase()}.`,
    dentist: "Dentist",
    anyTitle: "First available dentist",
    anyHint: "More openings, sooner. Recommended.",
    years: "yrs",
    s2: "When and where?",
    s2hint: "Openings update when you change office or day.",
    office: "Office",
    day: "Day",
    noSlots: ", no openings",
    time: "Time",
    pickDay: "Pick a day to see open times.",
    s3: "Your details",
    s3hint: "Only to confirm the appointment. No account needed.",
    name: "Full name",
    phone: "Mobile phone",
    email: "Email",
    emailPh: "you@email.com",
    notes: "Reason or comments (optional)",
    notesPh: "E.g. my gums bleed when I brush",
    notesHint: "Just what helps us prepare; medical details are best shared in person.",
    firstTime: "This is my first time at Alvea",
    consentA: "I agree to the processing of my data to manage this appointment, per the",
    privacy: "privacy policy [PENDING]",
    consentReq: "Required to book.",
    honeypot: "Leave this field empty",
    s4: "Appointment confirmed",
    s4hint: "We've sent the details by email and text.",
    allSet: (n: string) => `You're all set, ${n}.`,
    date: "Date",
    pro: "Dentist",
    tips: ["Arrive 10 minutes early with a photo ID and your insurance card.", "If you take medication, bring the list.", "To change or cancel, use “My appointments” or call the office."],
    again: "Book another appointment",
    back: "Back",
    stepOf: (a: number, b: number) => `Step ${a} of ${b}`,
    confirming: "Confirming…",
    confirm: "Confirm appointment",
    next: "Continue",
    summaryAria: "Appointment summary",
    yours: "Your appointment",
    confirmed: "Confirmed",
    draft: "Draft",
    codeLabel: "Booking code",
    copy: "Copy code",
    anyShort: "First available",
    duration: "Duration",
    fromCap: "From",
    perMonth: "/mo",
    or: "or",
    gcal: "Add to Google Calendar",
    ics: "Download .ics (Apple, Outlook)",
    wa: "Confirm on WhatsApp",
    policy: "Free cancellation up to 24 h before. The final price is confirmed after your assessment.",
    mine: "My appointments on this device",
    status: { confirmada: "confirmed", cancelada: "cancelled" },
    cancel: "Cancel",
    confirmCancel: (c: string) => `Cancel appointment ${c}?`,
    remove: "Remove from list",
    icsName: "appointment",
  },
};
type Dict = (typeof T)["es"];

export function BookingWizard({ lang = "es", initialService, initialDentist, initialLocation }: Props) {
  const t = T[lang] as Dict;
  const STEPS = stepsFor(lang);
  const { services } = getContent(lang);
  const getService = (id: string | null | undefined) => findService(lang, id);
  const getDentist = (id: string | null | undefined) => findDentist(lang, id);
  const getLocation = (id: string | null | undefined) => findLocation(lang, id);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const initial = useMemo(() => {
    const service = getService(initialService);
    let dentist = getDentist(initialDentist);
    if (service && dentist && !dentist.serviceIds.includes(service.id)) dentist = undefined;
    const draft: BookingDraft = {
      ...emptyDraft,
      serviceId: service?.id ?? null,
      dentistId: dentist?.id ?? null,
      locationId: getLocation(initialLocation)?.id ?? null,
    };
    const step = service ? (dentist ? 2 : 1) : 0;
    return { draft, step };
  }, [initialService, initialDentist, initialLocation]);

  const [draft, setDraft] = useState<BookingDraft>(initial.draft);
  const [step, setStep] = useState(initial.step);
  const [touched, setTouched] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  // Anti-spam: campo trampa invisible + momento en que se mostró el formulario.
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());

  const service = getService(draft.serviceId);
  const dentist = draft.dentistId && draft.dentistId !== "any" ? getDentist(draft.dentistId) : undefined;
  const location = getLocation(draft.locationId);

  const availableLocations = useMemo(() => locationsFor(draft.serviceId, draft.dentistId), [draft.serviceId, draft.dentistId]);

  // Mantiene la sede coherente con servicio + dentista.
  useEffect(() => {
    if (!draft.serviceId || !draft.dentistId) return;
    if (!draft.locationId || !availableLocations.some((l) => l.id === draft.locationId)) {
      setDraft((d) => ({ ...d, locationId: availableLocations[0]?.id ?? null, date: null, time: null }));
    }
  }, [availableLocations, draft.serviceId, draft.dentistId, draft.locationId]);

  const days = useMemo(() => (mounted ? upcomingDays(14) : []), [mounted]);
  const availParams =
    draft.serviceId && draft.dentistId && draft.locationId
      ? { serviceId: draft.serviceId, dentistId: draft.dentistId, locationId: draft.locationId }
      : null;
  const dayAvailability = useMemo(
    () => (availParams ? Object.fromEntries(days.map((d) => [d, dayHasAvailability(availParams, d)])) : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [days, draft.serviceId, draft.dentistId, draft.locationId],
  );
  const slots = useMemo(
    () => (availParams && draft.date ? getAvailability({ ...availParams, date: draft.date }) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draft.serviceId, draft.dentistId, draft.locationId, draft.date],
  );
  const chosenSlot = slots.find((s) => s.time === draft.time && s.available);
  const resolvedDentistId = dentist?.id ?? chosenSlot?.dentistId ?? null;

  const errors = validatePatient(draft.patient, lang);
  const canAdvance = [
    Boolean(service),
    Boolean(draft.dentistId),
    Boolean(location && draft.date && chosenSlot),
    Object.keys(errors).length === 0 && consent,
    false,
  ][step];

  const go = (n: number) => {
    setStep(n);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = async () => {
    if (step === 3) {
      setTouched(true);
      if (!canAdvance || !resolvedDentistId) return;
      setSubmitting(true);
      setServerError(null);
      try {
        const b = await submitBooking(draft, consent, { website: honeypot, startedAt }, lang);
        setBooking(b);
        go(4);
      } catch (err) {
        setServerError(err instanceof BookingError ? err.message : t.serverFail);
      } finally {
        setSubmitting(false);
      }
      return;
    }
    if (canAdvance) go(step + 1);
  };

  const restart = () => {
    setDraft(emptyDraft);
    setBooking(null);
    setConsent(false);
    setTouched(false);
    go(0);
  };

  const setPatient = (patch: Partial<BookingDraft["patient"]>) => setDraft((d) => ({ ...d, patient: { ...d.patient, ...patch } }));

  if (!mounted) {
    return <div className="card mt-8 min-h-[60vh]" aria-busy="true" />;
  }

  return (
    <div className={`mt-8 grid grid-cols-1 gap-6 md:mt-10 lg:grid-cols-12 lg:gap-8 ${step < 4 ? "max-lg:pb-20" : ""}`}>
      {/* Columna principal */}
      <div className="card flex min-w-0 flex-col lg:col-span-8">
        <Stepper steps={STEPS} step={step} maxReachable={booking ? 4 : Math.max(step, initial.step)} onGo={(n) => !booking && n < step && go(n)} />

        <div key={step} className="rise flex-1 px-5 py-8 md:px-10 md:py-10">
          {step === 0 && (
            <StepBlock title={t.s0} hint={t.s0hint}>
              <div role="radiogroup" aria-label={t.service} className="grid gap-3 sm:grid-cols-2">
                {services.map((s) => {
                  const selected = s.id === draft.serviceId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          serviceId: s.id,
                          dentistId: d.dentistId && d.dentistId !== "any" && !getDentist(d.dentistId)?.serviceIds.includes(s.id) ? null : d.dentistId,
                          date: null,
                          time: null,
                        }))
                      }
                      className="flex gap-4 p-3.5 rounded-2xl border border-line bg-card text-left transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-ink/30 hover:shadow-[var(--shadow-soft)] aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper"
                    >
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                        <Image src={s.image} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-medium">{s.name}</span>
                        <span className="num mt-1 block text-[13px] opacity-75">
                          {s.durationMin} min · {t.from} {formatPrice(s.priceFrom, lang)}
                        </span>
                        <span className="mt-1 block text-[12px] opacity-60">{s.financingNote}</span>
                      </span>
                      <Radio on={selected} />
                    </button>
                  );
                })}
              </div>
            </StepBlock>
          )}

          {step === 1 && (
            <StepBlock title={t.s1} hint={t.s1hint(service?.name ?? "")}>
              <div role="radiogroup" aria-label={t.dentist} className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  role="radio"
                  aria-checked={draft.dentistId === "any"}
                  onClick={() => setDraft((d) => ({ ...d, dentistId: "any", time: null }))}
                  className="flex items-center gap-4 p-3.5 sm:col-span-2 rounded-2xl border border-line bg-card text-left transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-ink/30 hover:shadow-[var(--shadow-soft)] aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-full bg-sun text-[20px] text-ink">✱</span>
                  <span className="flex-1">
                    <span className="block text-[16px] font-medium">{t.anyTitle}</span>
                    <span className="mt-1 block text-[13px] opacity-75">{t.anyHint}</span>
                  </span>
                  <Radio on={draft.dentistId === "any"} />
                </button>
                {dentistsFor(draft.serviceId).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    role="radio"
                    aria-checked={draft.dentistId === d.id}
                    onClick={() => setDraft((x) => ({ ...x, dentistId: d.id, time: null }))}
                    className="flex items-center gap-4 p-3.5 rounded-2xl border border-line bg-card text-left transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-ink/30 hover:shadow-[var(--shadow-soft)] aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper"
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-paper-2">
                      <Image src={d.image} alt="" fill sizes="56px" className="object-cover object-top" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px] font-medium">{d.name}</span>
                      <span className="mt-0.5 block text-[13px] opacity-75">{d.specialty}</span>
                      <span className="num mt-0.5 block text-[12px] opacity-60">
                        {d.years} {t.years} · {d.locationIds.map((l) => getLocation(l)?.district).join(", ")}
                      </span>
                    </span>
                    <Radio on={draft.dentistId === d.id} />
                  </button>
                ))}
              </div>
            </StepBlock>
          )}

          {step === 2 && (
            <StepBlock title={t.s2} hint={t.s2hint}>
              <fieldset className="min-w-0">
                <legend className="mb-3 text-[13px] font-medium text-ink-2">{t.office}</legend>
                <div className="flex flex-wrap gap-2">
                  {availableLocations.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={l.id === draft.locationId}
                      onClick={() => setDraft((d) => ({ ...d, locationId: l.id, date: null, time: null }))}
                      className="min-w-[180px] flex-1 px-4 py-3 text-[14px] rounded-2xl border border-line bg-card text-left transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-ink/30 hover:shadow-[var(--shadow-soft)] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
                    >
                      <span className="block font-medium">{l.district}</span>
                      <span className="block text-[12px] opacity-70">{l.address}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-8 min-w-0">
                <legend className="mb-3 text-[13px] font-medium text-ink-2">{t.day}</legend>
                <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0">
                  <div className="flex w-max gap-2 py-1 md:grid md:w-full md:grid-cols-7">
                    {days.map((iso) => {
                      const d = fromISODate(iso);
                      const ok = dayAvailability[iso];
                      const selected = iso === draft.date;
                      return (
                        <button
                          key={iso}
                          type="button"
                          disabled={!ok}
                          aria-pressed={selected}
                          aria-label={`${formatLongDate(iso, lang)}${ok ? "" : t.noSlots}`}
                          onClick={() => setDraft((x) => ({ ...x, date: iso, time: null }))}
                          className="num w-[68px] px-2 py-3 text-center disabled:border-transparent disabled:bg-paper-2 disabled:text-mute disabled:opacity-60 disabled:shadow-none md:w-auto rounded-2xl border border-line bg-card transition-[background-color,border-color,color,box-shadow] duration-200 hover:border-ink/30 hover:shadow-[var(--shadow-soft)] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
                        >
                          <span className="block text-[12px] opacity-70">{getContent(lang).weekdayShort[d.getDay() as Weekday]}</span>
                          <span className="mt-1 block text-[22px] leading-none font-medium">{d.getDate()}</span>
                          <span className="mt-1 block text-[11px] opacity-70">{d.toLocaleDateString(lang === "en" ? "en-US" : "es-US", { month: "short" })}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </fieldset>

              <fieldset className="mt-8 min-w-0">
                <legend className="mb-3 text-[13px] font-medium text-ink-2">
                  {t.time} {draft.date ? `· ${formatLongDate(draft.date, lang)}` : ""}
                </legend>
                {!draft.date ? (
                  <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-[14px] text-mute">{t.pickDay}</p>
                ) : (
                  <div className="num grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                    {slots.map((s) => (
                      <button
                        key={s.time}
                        type="button"
                        disabled={!s.available}
                        aria-pressed={draft.time === s.time}
                        onClick={() => setDraft((x) => ({ ...x, time: s.time }))}
                        className="h-11 rounded-full border border-line bg-card text-[14px] transition-[background-color,border-color,color,scale] duration-200 hover:border-ink/40 active:scale-[0.97] disabled:border-transparent disabled:bg-paper-2 disabled:text-mute disabled:line-through disabled:opacity-60 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink"
                      >
                        {formatTime(s.time)}
                      </button>
                    ))}
                  </div>
                )}
              </fieldset>
            </StepBlock>
          )}

          {step === 3 && (
            <StepBlock title={t.s3} hint={t.s3hint}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t.name} error={touched ? errors.name : undefined} id="f-name" className="sm:col-span-2">
                  <input id="f-name" className="field" autoComplete="name" maxLength={80} value={draft.patient.name} onChange={(e) => setPatient({ name: e.target.value })} aria-invalid={touched && Boolean(errors.name)} aria-describedby="f-name-err" />
                </Field>
                <Field label={t.phone} error={touched ? errors.phone : undefined} id="f-phone">
                  <input id="f-phone" className="field num" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="(323) 555-0148" value={draft.patient.phone} onChange={(e) => setPatient({ phone: e.target.value })} aria-invalid={touched && Boolean(errors.phone)} aria-describedby="f-phone-err" />
                </Field>
                <Field label={t.email} error={touched ? errors.email : undefined} id="f-email">
                  <input id="f-email" className="field" type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder={t.emailPh} value={draft.patient.email} onChange={(e) => setPatient({ email: e.target.value })} aria-invalid={touched && Boolean(errors.email)} aria-describedby="f-email-err" />
                </Field>
                <Field label={t.notes} id="f-notes" className="sm:col-span-2">
                  <textarea id="f-notes" rows={3} maxLength={500} className="field h-auto py-3" value={draft.patient.notes} onChange={(e) => setPatient({ notes: e.target.value })} placeholder={t.notesPh} aria-describedby="f-notes-hint" />
                  <span id="f-notes-hint" className="mt-1 block text-[12px] text-mute">
                    {t.notesHint}
                  </span>
                </Field>
              </div>
              <div className="mt-6 grid gap-3 rounded-2xl bg-paper-2/70 p-4 text-[14px]">
                <label className="flex items-start gap-3">
                  <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-accent)]" checked={draft.patient.firstVisit} onChange={(e) => setPatient({ firstVisit: e.target.checked })} />
                  {t.firstTime}
                </label>
                <label className="flex items-start gap-3">
                  <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-accent)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={touched && !consent} />
                  <span>
                    {t.consentA}{" "}
                    <a href="#" className="underline underline-offset-4">{t.privacy}</a>.
                    {touched && !consent ? <span className="mt-1 block text-[13px] text-warn">{t.consentReq}</span> : null}
                  </span>
                </label>
              </div>
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="f-website">{t.honeypot}</label>
                <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </div>
              {serverError ? (
                <p role="alert" className="mt-5 rounded-2xl bg-warn/10 px-4 py-3 text-[14px] text-warn">
                  {serverError}
                </p>
              ) : null}
            </StepBlock>
          )}

          {step === 4 && booking && (
            <StepBlock title={t.s4} hint={t.s4hint}>
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-line">
                <div className="flex items-center gap-3 bg-ink px-5 py-4 text-paper">
                  <span className="grid size-8 place-items-center rounded-full bg-sun text-ink"><Check className="size-4" aria-hidden /></span>
                  <span className="text-[16px] font-medium">{t.allSet(booking.patient.name.split(" ")[0])}</span>
                </div>
                <dl className="num grid gap-px bg-line sm:grid-cols-2">
                  {[
                    [t.date, formatLongDate(booking.date, lang)],
                    [t.time, formatTime(booking.time)],
                    [t.office, `${getLocation(booking.locationId)?.name} · ${getLocation(booking.locationId)?.address}`],
                    [t.pro, getDentist(booking.dentistId)?.name ?? ""],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-card px-5 py-4">
                      <dt className="label text-mute">{k}</dt>
                      <dd className="mt-1 text-[16px] first-letter:uppercase">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <ul className="mt-6 space-y-2 text-[14px] text-ink-2">
                {t.tips.map((tip) => (
                  <li key={tip}>· {tip}</li>
                ))}
              </ul>
              <button type="button" onClick={restart} className="btn btn-ghost mt-8">
                <RotateCcw className="size-4" aria-hidden /> {t.again}
              </button>
            </StepBlock>
          )}
        </div>

        {step < 4 && (
          <div className="z-30 flex items-center gap-2 border-t border-line bg-card/95 p-3 backdrop-blur max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:shadow-[0_-8px_24px_-12px_rgb(22_33_42/0.18)] lg:sticky lg:bottom-0 lg:rounded-b-[var(--radius-card)] lg:px-5">
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn btn-ghost h-12 px-4 text-[14px] disabled:opacity-30">
              <ArrowLeft className="size-4" aria-hidden /> <span className="hidden sm:inline">{t.back}</span>
            </button>
            <div className="num hidden flex-1 items-center px-3 text-[13px] text-mute md:flex">
              {t.stepOf(step + 1, STEPS.length)} · {STEPS[step]}
            </div>
            <button
              type="button"
              onClick={next}
              disabled={submitting || (step !== 3 && !canAdvance)}
              className="btn btn-primary group h-12 flex-1 justify-between px-6 text-[15px] disabled:bg-ink-2/30 disabled:text-paper md:max-w-[320px] md:flex-none"
            >
              {step === 3 ? (submitting ? t.confirming : t.confirm) : `${t.next}: ${STEPS[step + 1]}`}
              <ArrowRight className="arrow size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {/* Resumen lateral fijo */}
      <aside aria-label={t.summaryAria} className="lg:col-span-4">
        <div className="space-y-4 lg:sticky lg:top-24">
          <Summary lang={lang} draft={draft} booking={booking} resolvedDentistId={resolvedDentistId} />
          <MyBookings lang={lang} currentCode={booking?.code} />
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ piezas */

function Stepper({ steps: STEPS, step, maxReachable, onGo }: { steps: readonly string[]; step: number; maxReachable: number; onGo: (n: number) => void }) {
  const pct = (Math.min(step, STEPS.length - 1) / (STEPS.length - 1)) * 100;
  return (
    <div className="px-5 pt-5 md:px-10 md:pt-7">
      <div className="h-1.5 overflow-hidden rounded-full bg-paper-2" aria-hidden>
        <div className="h-full rounded-full bg-gradient-to-r from-sun to-accent transition-[width] duration-500 ease-[var(--ease-out)]" style={{ width: `${Math.max(pct, 6)}%` }} />
      </div>
      <ol className="no-scrollbar -mx-1 mt-4 flex gap-1 overflow-x-auto px-1">
        {STEPS.map((s, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={s} className="shrink-0">
              <button
                type="button"
                onClick={() => onGo(i)}
                disabled={!done || i > maxReachable}
                aria-current={current ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 text-[13px] transition-colors disabled:cursor-default ${
                  current ? "bg-ink text-paper" : done ? "text-ink hover:bg-paper-2" : "text-mute"
                }`}
              >
                <span
                  className={`num grid size-6 place-items-center rounded-full text-[11px] font-medium ${
                    current ? "bg-sun text-ink" : done ? "bg-sea/15 text-sea" : "bg-paper-2"
                  }`}
                >
                  {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                <span className={current ? "" : "max-md:sr-only"}>{s}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StepBlock({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-[38px] leading-[1.02] md:text-[50px]">{title}</h2>
      {hint ? <p className="mt-3 mb-8 text-[15px] text-ink-2">{hint}</p> : <div className="mb-8" />}
      {children}
    </div>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${on ? "border-current" : "border-ink/20"}`}>
      {on ? <span className="size-2.5 rounded-full bg-current" /> : null}
    </span>
  );
}

function Field({ label, error, id, className = "", children }: { label: string; error?: string; id: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[13px] font-medium text-ink-2">
        {label}
      </label>
      {children}
      <p id={`${id}-err`} className="mt-1.5 min-h-[18px] text-[13px] text-warn" aria-live="polite">
        {error ?? ""}
      </p>
    </div>
  );
}

function Summary({ lang, draft, booking, resolvedDentistId }: { lang: Lang; draft: BookingDraft; booking: Booking | null; resolvedDentistId: string | null }) {
  const t = T[lang] as Dict;
  const getService = (id: string | null | undefined) => findService(lang, id);
  const getDentist = (id: string | null | undefined) => findDentist(lang, id);
  const getLocation = (id: string | null | undefined) => findLocation(lang, id);
  const [copied, setCopied] = useState(false);
  const service = getService(draft.serviceId ?? booking?.serviceId);
  const location = getLocation(booking?.locationId ?? draft.locationId);
  const dentistName =
    getDentist(booking?.dentistId ?? (draft.dentistId === "any" ? resolvedDentistId : draft.dentistId))?.name ??
    (draft.dentistId === "any" ? t.anyShort : null);

  const rows: [string, string | null][] = [
    [t.service, service?.name ?? null],
    [t.dentist, dentistName],
    [t.office, location?.name ?? null],
    [t.date, draft.date ? formatLongDate(draft.date, lang) : null],
    [t.time, draft.time ? formatTime(draft.time) : null],
    [t.duration, service ? `${service.durationMin} min` : null],
  ];

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-5 pb-3 md:px-6">
        <p className="text-[15px] font-medium">{t.yours}</p>
        <p className={`pill ${booking ? "bg-sea/10 text-sea" : ""}`}>{booking ? t.confirmed : t.draft}</p>
      </div>

      {booking ? (
        <div className="mx-3 mb-2 rounded-2xl bg-ink px-4 py-4 text-paper">
          <p className="text-[12px] text-paper/70">{t.codeLabel}</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="num text-[28px] font-medium tracking-[0.04em]">{booking.code}</p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard?.writeText(booking.code);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="grid size-10 place-items-center rounded-full bg-paper/10 transition-colors hover:bg-paper/20"
              aria-label={t.copy}
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </button>
          </div>
        </div>
      ) : null}

      <dl className="num">
        {rows.map(([k, v]) => (
          <div key={k} className="mx-5 flex items-baseline justify-between gap-4 border-b border-line/70 py-2.5 text-[14px] md:mx-6">
            <dt className="text-mute">{k}</dt>
            <dd className={`text-right first-letter:uppercase ${v ? "" : "text-mute"}`}>{v ?? "—"}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between px-5 py-4 md:px-6">
          <dt className="text-[14px]">{t.fromCap}</dt>
          <dd className="text-[26px] font-medium tracking-[-0.02em]">{service ? formatPrice(service.priceFrom, lang) : "—"}</dd>
        </div>
      </dl>
      {service?.monthlyFrom ? <p className="num px-5 pb-4 text-[13px] text-mute md:px-6">{t.or} ${service.monthlyFrom}
          {t.perMonth} · {service.financingNote}</p> : null}

      {booking ? (
        <div className="grid gap-1 p-3">
          <a href={googleCalendarUrl(booking, lang)} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-3 text-[14px] transition-colors hover:bg-paper-2">
            <CalendarPlus className="size-4" strokeWidth={1.5} aria-hidden /> {t.gcal}
          </a>
          <a href={icsDataUrl(booking, lang)} download={`${t.icsName}-${booking.code}.ics`} className="flex items-center gap-3 rounded-xl px-3 py-3 text-[14px] transition-colors hover:bg-paper-2">
            <Download className="size-4" strokeWidth={1.5} aria-hidden /> {t.ics}
          </a>
          <a href={whatsappUrl(booking, lang)} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-3 text-[14px] transition-colors hover:bg-paper-2">
            <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden /> {t.wa}
          </a>
        </div>
      ) : (
        <p className="mx-3 mb-3 rounded-2xl bg-paper-2/70 px-4 py-3 text-[13px] leading-relaxed text-ink-2">
          {t.policy}
        </p>
      )}
    </div>
  );
}

function subscribe(cb: () => void) {
  window.addEventListener("alvea:bookings", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("alvea:bookings", cb);
    window.removeEventListener("storage", cb);
  };
}
let cacheRaw = "";
let cacheList: Booking[] = [];
function snapshot() {
  const list = getStoredBookings();
  const raw = JSON.stringify(list);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheList = list;
  }
  return cacheList;
}
const emptyList: Booking[] = [];

function MyBookings({ lang, currentCode }: { lang: Lang; currentCode?: string }) {
  const t = T[lang] as Dict;
  const list = useSyncExternalStore(subscribe, snapshot, () => emptyList);
  if (!list.length) return null;

  return (
    <section aria-labelledby="mis-citas" className="card overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-5 pb-2 md:px-6">
        <h2 id="mis-citas" className="text-[15px] font-medium">
          {t.mine}
        </h2>
        <span className="pill num">{list.length}</span>
      </div>
      <ul>
        {list.slice(0, 5).map((b) => {
          const s = findService(lang, b.serviceId);
          const cancelled = b.status === "cancelada";
          return (
            <li key={b.code} className={`mx-2 mb-1 rounded-2xl px-3 py-3 md:px-4 ${b.code === currentCode ? "bg-sun/20" : ""}`}>
              <div className="flex items-baseline justify-between gap-3">
                <span className={`num text-[14px] font-medium ${cancelled ? "text-mute line-through" : ""}`}>{b.code}</span>
                <span className={`label ${cancelled ? "text-warn" : "text-ok"}`}>{t.status[b.status]}</span>
              </div>
              <p className="num mt-0.5 text-[13px] text-ink-2 first-letter:uppercase">
                {s?.name} · {formatLongDate(b.date, lang)} · {formatTime(b.time)}
              </p>
              <div className="mt-2 flex gap-3 text-[12px]">
                {!cancelled ? (
                  <button
                    type="button"
                    className="underline underline-offset-4"
                    onClick={() => window.confirm(t.confirmCancel(b.code)) && cancelBooking(b.code)}
                  >
                    {t.cancel}
                  </button>
                ) : (
                  <button type="button" className="underline underline-offset-4" onClick={() => removeBooking(b.code)}>
                    {t.remove}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
