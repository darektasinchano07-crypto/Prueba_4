/**
 * Datos mock de la clínica (v2 · Los Ángeles). Todo el contenido de la web
 * sale de aquí: cambia textos, precios, horarios o sedes en este archivo y
 * la web, la reserva y el asistente se actualizan solos.
 *
 * Los testimonios y la galería son de EJEMPLO: sustitúyelos por reseñas
 * verificadas y fotos de pacientes con consentimiento antes de publicar.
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
  /** Una frase propia: humaniza la ficha. */
  quote: string;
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
  parking: string;
  hours: OpeningHours;
  /** Posición del pin en el mapa ilustrado (porcentaje 0–100). */
  map: { x: number; y: number };
  mapsUrl: string;
};

export const clinic = {
  name: "Alvea",
  legalName: "Alvea Dental Group, PC",
  tagline: "Odontología precisa, con calidez de barrio.",
  city: "Los Ángeles",
  founded: 2009,
  mainPhone: "(323) 555-0148",
  mainWhatsapp: "13235550148",
  email: "hola@alvea.dental",
  emergencyPhone: "(323) 555-0199",
  emergencyPublic: "911",
  languages: "Atendemos en español e inglés",
  registry: "Proyecto de demostración · datos ficticios",
  timeZone: "America/Los_Angeles",
} as const;

export const kpis = [
  { value: "16", unit: "años", label: "cuidando sonrisas en LA" },
  { value: "4.9", unit: "/5", label: "valoración media (ejemplo)" },
  { value: "38,000", unit: "+", label: "pacientes atendidos" },
  { value: "ES·EN", unit: "", label: "atención bilingüe" },
] as const;

export const story = {
  title: "Empezamos con dos sillones en Sunset Boulevard.",
  body: [
    "En 2009 la Dra. Lucía Moreno abrió Alvea en un local pequeño de Silver Lake con una idea sencilla: explicar cada tratamiento como se lo explicaría a su propia familia, en el idioma en que cada paciente se sienta cómodo.",
    "Hoy somos tres clínicas y cinco especialistas, pero seguimos trabajando igual: presupuesto por escrito antes de empezar, sin prisas en el sillón y con tiempo para tus preguntas.",
  ],
  signature: "Dra. Lucía Moreno, fundadora",
  image: "/img/la-palms.jpg",
  milestones: [
    { year: "2009", text: "Abrimos en Silver Lake" },
    { year: "2015", text: "Llegamos a Santa Monica" },
    { year: "2021", text: "Nueva sede en West Hollywood" },
    { year: "2025", text: "Escáner 3D en las tres sedes" },
  ],
} as const;

export const services: Service[] = [
  {
    id: "primera-visita",
    name: "Primera visita",
    short: "Diagnóstico completo",
    description: "Exploración, radiografía panorámica digital, plan por escrito y presupuesto cerrado.",
    image: "/img/clinic-bright.jpg",
    durationMin: 45,
    priceFrom: 0,
    monthlyFrom: null,
    financingNote: "Gratis si inicias tratamiento · $95 sin tratamiento",
    tag: "General",
  },
  {
    id: "higiene",
    name: "Limpieza y revisión",
    short: "Higiene profesional",
    description: "Limpieza con ultrasonidos, pulido, revisión de encías y consejos de cepillado.",
    image: "/img/service-general.jpg",
    durationMin: 50,
    priceFrom: 145,
    monthlyFrom: null,
    financingNote: "Cubierta al 100 % por la mayoría de seguros PPO",
    tag: "Prevención",
  },
  {
    id: "blanqueamiento",
    name: "Blanqueamiento",
    short: "Estética dental",
    description: "Blanqueamiento combinado en clínica y en casa, con férulas a medida y control de sensibilidad.",
    image: "/img/service-cosmetic.jpg",
    durationMin: 60,
    priceFrom: 395,
    monthlyFrom: 33,
    financingNote: "12 meses sin intereses",
    tag: "Estética",
  },
  {
    id: "implantes",
    name: "Implantes",
    short: "Cirugía guiada",
    description: "Implante de titanio con planificación 3D y corona definitiva. Garantía de 10 años.",
    image: "/img/service-implants.jpg",
    durationMin: 90,
    priceFrom: 3200,
    monthlyFrom: 134,
    financingNote: "Hasta 24 meses sin intereses",
    tag: "Cirugía",
  },
  {
    id: "ortodoncia",
    name: "Ortodoncia invisible",
    short: "Alineadores transparentes",
    description: "Escaneo intraoral, simulación del resultado y alineadores con revisiones incluidas.",
    image: "/img/service-ortho.jpg",
    durationMin: 60,
    priceFrom: 4500,
    monthlyFrom: 188,
    financingNote: "Hasta 36 meses · 9.9 % APR",
    tag: "Ortodoncia",
  },
  {
    id: "urgencias",
    name: "Urgencias",
    short: "Dolor, golpe o rotura",
    description: "Atención el mismo día para dolor agudo, infecciones, fracturas o pérdida de empastes.",
    image: "/img/service-emergency.jpg",
    durationMin: 30,
    priceFrom: 125,
    monthlyFrom: null,
    financingNote: "Se descuenta del tratamiento",
    tag: "Urgencia",
  },
];

export const dentists: Dentist[] = [
  {
    id: "lucia-moreno",
    name: "Dra. Lucía Moreno, DDS",
    role: "Fundadora · Directora clínica",
    specialty: "Implantología y cirugía oral",
    years: 18,
    license: "CA Lic. 54471",
    image: "/img/dr-mora.jpg",
    languages: ["ES", "EN"],
    serviceIds: ["primera-visita", "implantes", "urgencias"],
    locationIds: ["silver-lake", "santa-monica"],
    days: [1, 2, 3, 4],
    quote: "Si entiendes tu tratamiento, lo vives con calma.",
  },
  {
    id: "marcus-reyes",
    name: "Dr. Marcus Reyes, DMD",
    role: "Ortodoncista",
    specialty: "Ortodoncia invisible y funcional",
    years: 12,
    license: "CA Lic. 61208",
    image: "/img/dr-elyassi.jpg",
    languages: ["EN", "ES"],
    serviceIds: ["primera-visita", "ortodoncia"],
    locationIds: ["silver-lake", "west-hollywood"],
    days: [1, 3, 5, 6],
    quote: "Me gusta enseñarte tu sonrisa final antes de empezar.",
  },
  {
    id: "hannah-kim",
    name: "Dra. Hannah Kim, DDS",
    role: "Odontóloga estética",
    specialty: "Estética dental y carillas",
    years: 9,
    license: "CA Lic. 73185",
    image: "/img/dr-saadat.jpg",
    languages: ["EN", "KO", "ES"],
    serviceIds: ["primera-visita", "blanqueamiento", "higiene"],
    locationIds: ["santa-monica", "west-hollywood"],
    days: [2, 3, 4, 5, 6],
    quote: "Natural siempre gana a perfecto.",
  },
  {
    id: "arjun-mehta",
    name: "Dr. Arjun Mehta, DDS",
    role: "Odontólogo general",
    specialty: "Endodoncia y urgencias",
    years: 7,
    license: "CA Lic. 80542",
    image: "/img/dr-sewell.jpg",
    languages: ["EN", "HI", "ES"],
    serviceIds: ["primera-visita", "higiene", "urgencias"],
    locationIds: ["silver-lake", "west-hollywood"],
    days: [1, 2, 3, 4, 5, 6],
    quote: "Nadie debería pasar un fin de semana con dolor de muelas.",
  },
  {
    id: "elena-ruiz",
    name: "Dra. Elena Ruiz, DDS",
    role: "Periodoncista",
    specialty: "Encías y mantenimiento",
    years: 14,
    license: "CA Lic. 65539",
    image: "/img/dr-aslemand.jpg",
    languages: ["ES", "EN", "PT"],
    serviceIds: ["primera-visita", "higiene", "implantes"],
    locationIds: ["santa-monica", "silver-lake"],
    days: [1, 2, 4, 5],
    quote: "Unas encías sanas son la base de todo lo demás.",
  },
];

export const locations: Location[] = [
  {
    id: "silver-lake",
    name: "Alvea Silver Lake",
    district: "Silver Lake",
    address: "3318 Sunset Blvd, Suite 2",
    postalCode: "Los Angeles, CA 90026",
    phone: "(323) 555-0148",
    whatsapp: "13235550148",
    email: "silverlake@alvea.dental",
    transit: "Metro Bus 2 y 4 · parada Sunset/Edgecliffe",
    parking: "Parking validado 2 h en el edificio",
    hours: {
      1: ["08:00", "18:00"],
      2: ["08:00", "18:00"],
      3: ["08:00", "18:00"],
      4: ["08:00", "18:00"],
      5: ["08:00", "18:00"],
      6: ["09:00", "14:00"],
    },
    map: { x: 80, y: 30 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sunset+Blvd+Silver+Lake+Los+Angeles",
  },
  {
    id: "santa-monica",
    name: "Alvea Santa Monica",
    district: "Santa Monica",
    address: "1450 Wilshire Blvd",
    postalCode: "Santa Monica, CA 90403",
    phone: "(310) 555-0162",
    whatsapp: "13105550162",
    email: "santamonica@alvea.dental",
    transit: "Metro E Line · 17th St/SMC, 6 min a pie",
    parking: "Parking gratuito detrás del edificio",
    hours: {
      1: ["09:00", "19:00"],
      2: ["09:00", "19:00"],
      3: ["09:00", "19:00"],
      4: ["09:00", "19:00"],
      5: ["09:00", "17:00"],
    },
    map: { x: 16, y: 64 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Wilshire+Blvd+Santa+Monica",
  },
  {
    id: "west-hollywood",
    name: "Alvea West Hollywood",
    district: "West Hollywood",
    address: "8560 Santa Monica Blvd",
    postalCode: "West Hollywood, CA 90069",
    phone: "(310) 555-0177",
    whatsapp: "13105550177",
    email: "weho@alvea.dental",
    transit: "Metro Bus 4 · parada Santa Monica/La Cienega",
    parking: "Valet gratuito para pacientes",
    hours: {
      1: ["10:00", "19:00"],
      2: ["10:00", "19:00"],
      3: ["10:00", "19:00"],
      4: ["10:00", "19:00"],
      5: ["10:00", "19:00"],
      6: ["10:00", "15:00"],
    },
    map: { x: 52, y: 40 },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Santa+Monica+Blvd+West+Hollywood",
  },
];

export const paymentMethods = [
  { id: "card", name: "Tarjeta", detail: "Visa, Mastercard, Amex y Discover." },
  { id: "wallet", name: "Apple Pay · Google Pay", detail: "Pago sin contacto en recepción." },
  { id: "hsa", name: "HSA / FSA", detail: "Aceptamos tarjetas de cuentas de salud." },
  { id: "insurance", name: "Seguros PPO", detail: "Delta Dental, Cigna, Aetna, MetLife y Guardian. Facturamos por ti." },
  { id: "financing", name: "Financiación", detail: "CareCredit y Cherry. Respuesta en 5 minutos." },
  { id: "cash", name: "Sin seguro", detail: "Plan de membresía Alvea+ desde $29/mes." },
] as const;

export const financingPlans = [
  { months: 6, apr: "0 %", note: "Sin intereses (desde $200)" },
  { months: 12, apr: "0 %", note: "Sin intereses (desde $1,000)" },
  { months: 24, apr: "0 %", note: "Implantes y ortodoncia" },
  { months: 36, apr: "9.9 % APR", note: "Tratamientos combinados" },
] as const;

export const faqs = [
  {
    q: "¿Duele?",
    a: "Casi nunca. Usamos anestesia local con gel tópico previo y, si lo necesitas, sedación consciente. Si notas molestia, levantas la mano y paramos.",
  },
  {
    q: "¿Cuánto cuesta la primera visita?",
    a: "Es gratis si inicias tratamiento con nosotros. Si solo quieres el diagnóstico y las radiografías, son $95. Con seguro PPO suele estar cubierta.",
  },
  {
    q: "¿Qué pasa en la primera visita?",
    a: "Revisamos boca y encías, hacemos radiografías digitales y te damos el plan por escrito con un presupuesto cerrado. Dura unos 45 minutos.",
  },
  {
    q: "¿Atendéis urgencias?",
    a: "Sí, el mismo día en horario de clínica. Fuera de horario, llama al (323) 555-0199. Si hay dificultad para respirar o tragar, llama al 911.",
  },
  {
    q: "¿Trabajáis con mi seguro?",
    a: "Somos in-network con los principales seguros PPO y facturamos directamente. Te decimos tu copago antes de empezar.",
  },
  {
    q: "¿Y si no tengo seguro?",
    a: "Tienes precios cerrados, financiación sin intereses y el plan Alvea+ (limpiezas, revisiones y 15 % de descuento) desde $29/mes.",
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

/** Galería de sonrisas (fotos de ejemplo). */
export const smiles = [
  { image: "/img/smile-1.jpg", treatment: "Carillas", detail: "2 visitas", neighborhood: "Echo Park" },
  { image: "/img/smile-2.jpg", treatment: "Ortodoncia invisible", detail: "11 meses", neighborhood: "Downtown LA" },
  { image: "/img/smile-3.jpg", treatment: "Blanqueamiento", detail: "4 semanas", neighborhood: "Venice" },
  { image: "/img/smile-4.jpg", treatment: "Implante unitario", detail: "3 meses", neighborhood: "Los Feliz" },
  { image: "/img/smile-5.jpg", treatment: "Limpieza + blanqueamiento", detail: "1 mes", neighborhood: "Santa Monica" },
  { image: "/img/smile-6.jpg", treatment: "Ortodoncia invisible", detail: "9 meses", neighborhood: "Silver Lake" },
] as const;

/** Testimonios de EJEMPLO. Sustituir por reseñas verificadas. */
export const testimonials = [
  {
    name: "Daniela R.",
    place: "Silver Lake",
    treatment: "Ortodoncia invisible",
    text: "Me enseñaron cómo iba a quedar antes de empezar y me explicaron el precio al dólar. Cero sorpresas.",
  },
  {
    name: "Kevin T.",
    place: "Santa Monica",
    treatment: "Urgencia",
    text: "Llamé un sábado con la muela partida y a las dos horas estaba solucionado.",
  },
  {
    name: "María José L.",
    place: "Boyle Heights",
    treatment: "Implante",
    text: "Por fin una clínica donde mi madre puede hablar en español con su dentista sin intérprete.",
  },
  {
    name: "Priya S.",
    place: "West Hollywood",
    treatment: "Blanqueamiento",
    text: "Natural, nada de dientes de anuncio. Y la sensibilidad, controlada.",
  },
] as const;

export const navLinks = [
  { href: "/#servicios", label: "Servicios", index: "02" },
  { href: "/#equipo", label: "Equipo", index: "03" },
  { href: "/#resultados", label: "Sonrisas", index: "04" },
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
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

/** "13:30" → "1:30 PM" (formato habitual en EE. UU.). */
export function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Agrupa días con el mismo horario: "Lun–Vie 8:00 AM–6:00 PM". */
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
    const time = h ? `${formatTime(h[0])}–${formatTime(h[1])}` : "Cerrado";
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
