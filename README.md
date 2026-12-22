# Alvea — web de clínica dental (Next.js)

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Lucide React.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Estructura

| Ruta | Qué contiene |
|---|---|
| `app/(es)/` y `app/(en)/` | Rutas en español (`/`, `/reservar`) e inglés (`/en`, `/en/reservar`), cada una con su layout |
| `components/HomePage.tsx`, `components/BookingPage.tsx` | Home y reserva, compartidas por los dos idiomas (`?servicio=`, `?dentista=`, `?sede=` preseleccionan) |
| `components/SiteShell.tsx` | `<html>`, fuentes, cabecera, pie y asistente |
| `app/api/assistant/route.ts` | Endpoint opcional del asistente con LLM |
| `app/globals.css` | Tokens de diseño (colores, fuentes) y utilidades `.label`, `.num`, `.btn`, `.field` |
| `components/` | Un componente por sección + `booking/BookingWizard.tsx` |
| `data/clinic.ts` | Todos los datos mock en español: servicios, precios, equipo, sedes, horarios, FAQ, pagos |
| `data/clinic.en.ts` | Traducción al inglés de esos textos (por id; precios, horarios y fotos salen de `clinic.ts`) |
| `data/content.ts` | `getContent(lang)` mezcla ambos; usa esto en los componentes |
| `lib/i18n.ts` | Tipo `Lang`, `localHref()` y `switchHref()` para el selector ES/EN |
| `lib/booking.ts` | Disponibilidad, validación, código de cita, .ics / Google Calendar / WhatsApp, gestión local |
| `lib/assistant.ts` | Respuestas rápidas del asistente (chips y palabras clave) |

## Idiomas (ES / EN)

- Textos de datos (servicios, equipo, FAQ…): `data/clinic.ts` (ES) y `data/clinic.en.ts` (EN).
- Textos de interfaz: un diccionario `T = { es, en }` al principio de cada componente.
- Mensajes de la reserva (validación, WhatsApp, calendario): `lib/booking.ts`, objeto `M`.
- Enlaces internos: usa siempre `localHref(lang, "/reservar")` para no saltar de idioma.

## Cambiar colores y acentos
Edita el bloque `@theme` de `app/globals.css` (`--color-paper`, `--color-ink`, `--color-line`, `--color-accent`…).
Las fuentes se cargan en `app/layout.tsx` con `next/font/google`.

## Conectar la agenda real
Reimplementa `getAvailability()` y `submitBooking()` en `lib/booking.ts` llamando a tu API; la UI no cambia.
`cancelBooking()` / `getStoredBookings()` usan `localStorage` y pueden pasar a tu backend igual.

## Activar el LLM del chat
Define `ANTHROPIC_API_KEY` en el entorno del servidor (p. ej. `.env.local`). Sin ella el asistente usa
respuestas locales. El prompt de sistema y el modelo están en `app/api/assistant/route.ts`.

Fotos: Unsplash (ver `assets/CREDITS.md`), sustituir por fotos propias antes de publicar.

## Seguridad

- **Claves:** solo en variables de entorno. Copia `.env.example` a `.env.local`; `.env*` está en `.gitignore`.
- **Cabeceras:** `next.config.ts` añade CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors` y `Permissions-Policy`.
- **HTTPS:** Vercel/Netlify lo fuerzan solos. Tras un proxy TLS propio, define `FORCE_HTTPS=1` (`proxy.ts` redirige http → https).
- **Formularios:** `/api/bookings` y `/api/newsletter` validan todo en el servidor (`lib/booking.ts` → `validateBookingRequest`), con honeypot, tiempo mínimo de rellenado, límite de tamaño, comprobación de origen y límite por IP (`lib/security.ts`). El límite es en memoria: con varias instancias, usa un almacén compartido (Upstash, Redis).
- **Dependencias:** `npm audit` sin vulnerabilidades a fecha de esta versión.
