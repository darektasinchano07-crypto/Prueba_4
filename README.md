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
| `app/page.tsx` | Home: hero, servicios, equipo, antes/después, precios, FAQ, sedes, CTA de cita |
| `app/reservar/page.tsx` | Reserva en 5 pasos (`?servicio=`, `?dentista=`, `?sede=` preseleccionan) |
| `app/api/assistant/route.ts` | Endpoint opcional del asistente con LLM |
| `app/globals.css` | Tokens de diseño (colores, fuentes) y utilidades `.label`, `.num`, `.btn`, `.field` |
| `components/` | Un componente por sección + `booking/BookingWizard.tsx` |
| `data/clinic.ts` | Todos los datos mock: servicios, precios, equipo, sedes, horarios, FAQ, pagos |
| `lib/booking.ts` | Disponibilidad, validación, código de cita, .ics / Google Calendar / WhatsApp, gestión local |
| `lib/assistant.ts` | Respuestas rápidas del asistente (chips y palabras clave) |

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
