/**
 * Datos mock de la clínica. Todo el contenido de la web sale de aquí:
 * cambia textos, precios, horarios o sedes en este archivo y la web,
 * la reserva y el asistente se actualizan solos.
 */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo

export type Service = {
  id: string;
  name: string;
  short: string;
  description: string;
  image: string;
  durationMin: number;
  priceFrom: number;
  /** Cuota mensual orientativa con financiación, o null si no aplica. */
  monthlyFrom: number | null;
  financingNote: string;
  tag: string;
};

export type Dentist = {
  id: string;
  name: string;
  role: string;
  specialty: string;
  years: number;
  license: string;
  image: string;
  languages: string[];
  serviceIds: string[];
  locationIds: string[];
  /** Días de la semana que pasa consulta. */
  days: Weekday[];
};

export type OpeningHours = Partial<Record<Weekday, [open: string, close: string]>>;

export type Location = {
  id: string;
  name: string;
  district: string;
  address: string;
  postalCode: string;
  phone: string;
  whatsapp: string; // formato internacional sin "+"
  email: string;
  transit: string;
  hours: OpeningHours;
  /** Posición del pin en el mapa ilustrado (porcentaje 0–100). */
  map: { x: number; y: number };
  mapsUrl: string;
};

export const clinic = {
  name: "Alvea",
  legalName: "Alvea Clínica Dental S.L.",
  tagline: "Odontología precisa, explicada con claridad.",
  city: "Madrid",
  founded: 2009,
  mainPhone: "+34 910 482 316",
  mainWhatsapp: "34610482316",
  email: "hola@alvea.dental",
  emergencyPhone: "+34 610 482 316",
  registry: "Centro sanitario autorizado CS-14872 · Comunidad de Madrid",
} as const;

export const kpis = [
  { value: "16", unit: "años", label: "de práctica clínica en Madrid" },
  { value: "4,9", unit: "/5", label: "valoración media · 1.240 reseñas" },
  { value: "38.000", unit: "+", label: "pacientes atendidos" },
  { value: "24", unit: "h", label: "para urgencias con cita" },
] as const;

export const services: Service[] = [
  {
    id: "primera-visita",
    name: "Primera visita",
    short: "Diagnóstico completo",
    description:
      "Exploración, radiografía panorámica digital, plan por escrito y presupuesto cerrado.",
    image: "/img/hero-clinic.jpg",
    durationMin: 45,
    priceFrom: 0,
    monthlyFrom: null,
    financingNote: "Gratuita al iniciar tratamiento",
    tag: "General",
  },
  {
    id: "higiene",
    name: "Higiene y revisión",
    short: "Limpieza profesional",
    description:
      "Tartrectomía con ultrasonidos, pulido, revisión de encías y consejo de cepillado.",
    image: "/img/service-general.jpg",
    durationMin: 40,
    priceFrom: 60,
    monthlyFrom: null,
    financingNote: "Incluida en el plan anual Alvea+",
    tag: "Prevención",
  },
  {
    id: "blanqueamiento",
    name: "Blanqueamiento",
    short: "Estética dental",
    description:
      "Blanqueamiento combinado en clínica y en casa, con férulas a medida y control de sensibilidad.",
    image: "/img/service-cosmetic.jpg",
    durationMin: 60,
    priceFrom: 290,
    monthlyFrom: 25,
    financingNote: "12 meses sin intereses",
    tag: "Estética",
  },
  {
    id: "implantes",
    name: "Implantes",
    short: "Cirugía guiada",
    description:
      "Implante de titanio con planificación 3D y corona definitiva. Garantía de 10 años.",
    image: "/img/service-implants.jpg",
    durationMin: 90,
    priceFrom: 950,
    monthlyFrom: 42,
    financingNote: "Hasta 24 meses sin intereses",
    tag: "Cirugía",
  },
  {
    id: "ortodoncia",
    name: "Ortodoncia invisible",
    short: "Alineadores transparentes",
    description:
      "Escaneo intraoral, simulación del resultado y alineadores con revisiones incluidas.",
    image: "/img/service-ortho.jpg",
    durationMin: 60,
    priceFrom: 2400,
    monthlyFrom: 89,
    financingNote: "Hasta 36 meses · TIN 0 %",
    tag: "Ortodoncia",
  },
  {
    id: "urgencias",
    name: "Urgencias",
    short: "Dolor, golpe o rotura",
    description:
      "Atención el mismo día para dolor agudo, infecciones, fracturas o pérdida de empastes.",
    image: "/img/service-emergency.jpg",
    durationMin: 30,
    priceFrom: 45,
    monthlyFrom: null,
    financingNote: "Se descuenta del tratamiento",
    tag: "Urgencia",
  },
];

export const dentists: Dentist[] = [
  {
    id: "lucia-moreno",
    name: "Dra. Lucía Moreno",
    role: "Directora médica",
    specialty: "Implantología y cirugía oral",
    years: 18,
    license: "Col. 28-4471",
    image: "/img/dr-mora.jpg",
    languages: ["ES", "EN"],
    serviceIds: ["primera-visita", "implantes", "urgencias"],
    locationIds: ["chamberi", "salamanca"],
    days: [1, 2, 3, 4],
  },
  {
    id: "javier-anaya",
    name: "Dr. Javier Anaya",
    role: "Ortodoncista",
    specialty: "Ortodoncia invisible y funcional",
    years: 12,
    license: "Col. 28-6120",
    image: "/img/dr-elyassi.jpg",
    languages: ["ES", "EN", "FR"],
    serviceIds: ["primera-visita", "ortodoncia"],
    locationIds: ["chamberi", "chamartin"],
    days: [1, 3, 5],
  },
  {
    id: "irene-sallent",
    name: "Dra. Irene Sallent",
    role: "Odontóloga estética",
    specialty: "Estética dental y carillas",
    years: 9,
    license: "Col. 28-7318",
    image: "/img/dr-saadat.jpg",
    languages: ["ES", "CA", "EN"],
    serviceIds: ["primera-visita", "blanqueamiento", "higiene"],
    locationIds: ["salamanca"],
    days: [2, 3, 4, 5, 6],
  },
  {
    id: "omar-belkadi",
    name: "Dr. Omar Belkadi",
    role: "Odontólogo general",
    specialty: "Endodoncia y urgencias",
    years: 7,
    license: "Col. 28-8054",
    image: "/img/dr-sewell.jpg",
    languages: ["ES", "AR", "EN"],
    serviceIds: ["primera-visita", "higiene", "urgencias"],
    locationIds: ["chamberi", "chamartin"],
    days: [1, 2, 3, 4, 5, 6],
  },
  {
    id: "carmen-vidal",
    name: "Dra. Carmen Vidal",
    role: "Periodoncista",
    specialty: "Encías y mantenimiento",
    years: 14,
    license: "Col. 28-5539",
    image: "/img/dr-aslemand.jpg",
    languages: ["ES", "PT"],
    serviceIds: ["primera-visita", "higiene", "implantes"],
    locationIds: ["chamartin", "salamanca"],
    days: [1, 2, 4, 5],
  },
];

export const locations: Location[] = [
  {
    id: "chamberi",
    name: "Alvea Chamberí",
    district: "Chamberí",
    address: "Calle de Santa Engracia 112, 1.º",
    postalCode: "28003 Madrid",
    phone: "+34 910 482 316",
    whatsapp: "34610482316",
    email: "chamberi@alvea.dental",
    transit: "Metro Ríos Rosas (L1) · 3 min a pie",
    hours: {
      1: ["09:00", "20:00"],
      2: ["09:00", "20:00"],
      3: ["09:00", "20:00"],
      4: ["09:00", "20:00"],
      5: ["09:00", "15:00"],
    },
    map: { x: 38, y: 34 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Calle+de+Santa+Engracia+112+Madrid",
  },
  {
    id: "salamanca",
    name: "Alvea Salamanca",
    district: "Salamanca",
    address: "Calle de Velázquez 57, bajo",
    postalCode: "28001 Madrid",
    phone: "+34 910 482 317",
    whatsapp: "34610482317",
    email: "salamanca@alvea.dental",
    transit: "Metro Velázquez (L4) · 2 min a pie",
    hours: {
      1: ["10:00", "21:00"],
      2: ["10:00", "21:00"],
      3: ["10:00", "21:00"],
      4: ["10:00", "21:00"],
      5: ["10:00", "19:00"],
      6: ["10:00", "14:00"],
    },
    map: { x: 64, y: 58 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Calle+de+Velazquez+57+Madrid",
  },
  {
    id: "chamartin",
    name: "Alvea Chamartín",
    district: "Chamartín",
    address: "Calle del Príncipe de Vergara 210",
    postalCode: "28002 Madrid",
    phone: "+34 910 482 318",
    whatsapp: "34610482318",
    email: "chamartin@alvea.dental",
    transit: "Metro Concha Espina (L9) · 4 min a pie",
    hours: {
      1: ["08:30", "19:30"],
      2: ["08:30", "19:30"],
      3: ["08:30", "19:30"],
      4: ["08:30", "19:30"],
      5: ["08:30", "19:30"],
      6: ["09:00", "13:00"],
    },
    map: { x: 72, y: 22 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Calle+Principe+de+Vergara+210+Madrid",
  },
];

export const paymentMethods = [
  { id: "card", name: "Tarjeta", detail: "Visa, Mastercard, Amex. Contactless en recepción." },
  { id: "bizum", name: "Bizum", detail: "Al número de la sede. Confirmación inmediata." },
  { id: "cash", name: "Efectivo", detail: "Hasta 1.000 € por operación (Ley 7/2012)." },
  { id: "transfer", name: "Transferencia", detail: "Para tratamientos con presupuesto aceptado." },
  { id: "financing", name: "Financiación", detail: "De 3 a 36 meses. Respuesta en 5 minutos." },
  { id: "insurance", name: "Mutuas", detail: "Adeslas, Sanitas, DKV, Asisa y Mapfre (reembolso)." },
] as const;

export const financingPlans = [
  { months: 6, apr: "0 %", note: "Sin intereses ni comisiones" },
  { months: 12, apr: "0 %", note: "Sin intereses ni comisiones" },
  { months: 24, apr: "0 %", note: "Tratamientos desde 900 €" },
  { months: 36, apr: "5,9 % TAE", note: "Ortodoncia e implantes múltiples" },
] as const;

export const faqs = [
  {
    q: "¿Duele?",
    a: "Casi nunca. Usamos anestesia local con aplicación previa de gel tópico. Si notas molestia, paramos al momento: tú levantas la mano y nosotros esperamos.",
  },
  {
    q: "¿Cuánto cuesta la primera visita?",
    a: "Es gratuita si inicias tratamiento con nosotros. Si solo quieres el diagnóstico y la radiografía, son 40 €.",
  },
  {
    q: "¿Qué pasa en la primera visita?",
    a: "Revisamos boca y encías, hacemos una panorámica digital y te damos el plan por escrito con un presupuesto cerrado. Dura unos 45 minutos.",
  },
  {
    q: "¿Atendéis urgencias?",
    a: "Sí, el mismo día en horario de clínica. Fuera de horario, llama al +34 610 482 316 y te indicamos qué hacer.",
  },
  {
    q: "¿Puedo pagar a plazos?",
    a: "Sí. Desde 6 meses sin intereses en tratamientos a partir de 300 €. La aprobación tarda unos 5 minutos en recepción.",
  },
  {
    q: "¿Trabajáis con mi seguro?",
    a: "Trabajamos por reembolso con Adeslas, Sanitas, DKV, Asisa y Mapfre. Te damos la factura y el informe para que tu mutua te devuelva el importe.",
  },
] as const;

export const results = [
  {
    id: "blanqueamiento",
    label: "Blanqueamiento combinado",
    detail: "3 sesiones · 4 semanas",
    image: "/img/service-cosmetic.jpg",
    focus: "50% 30%",
  },
  {
    id: "ortodoncia",
    label: "Ortodoncia invisible",
    detail: "14 meses · 22 alineadores",
    image: "/img/service-ortho.jpg",
    focus: "50% 38%",
  },
] as const;

export const navLinks = [
  { href: "/#servicios", label: "Servicios", index: "02" },
  { href: "/#equipo", label: "Equipo", index: "03" },
  { href: "/#resultados", label: "Resultados", index: "04" },
  { href: "/#precios", label: "Precios", index: "05" },
  { href: "/#sedes", label: "Sedes", index: "07" },
] as const;

export const weekdayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"] as const;
export const weekdayShort = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;

export function getService(id: string | null | undefined) {
  return services.find((s) => s.id === id);
}
export function getDentist(id: string | null | undefined) {
  return dentists.find((d) => d.id === id);
}
export function getLocation(id: string | null | undefined) {
  return locations.find((l) => l.id === id);
}

export function formatPrice(value: number) {
  if (value === 0) return "Gratis";
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions).format(value);
}

/** Agrupa días con el mismo horario: "Lun–Jue 09:00–20:00". */
export function summarizeHours(hours: OpeningHours) {
  const order: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
  const rows: { days: string; time: string }[] = [];
  let start: Weekday | null = null;
  let prev: Weekday | null = null;
  let current = "";
  const flush = () => {
    if (start === null || prev === null) return;
    const days = start === prev ? weekdayShort[start] : `${weekdayShort[start]}–${weekdayShort[prev]}`;
    rows.push({ days, time: current });
  };
  for (const d of order) {
    const h = hours[d];
    const time = h ? `${h[0]}–${h[1]}` : "Cerrado";
    if (time !== current) {
      flush();
      start = d;
      current = time;
    }
    prev = d;
  }
  flush();
  return rows;
}
