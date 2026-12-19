/**
 * Redirige http → https cuando FORCE_HTTPS=1 y el hosting está detrás de un proxy
 * TLS que informa del protocolo original en x-forwarded-proto (Render, Fly, Nginx…).
 * En Vercel o Netlify no hace falta: ya fuerzan HTTPS. Es opt-in porque
 * `next start` en local también marca las peticiones como http.
 */
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  if (process.env.FORCE_HTTPS === "1" && req.headers.get("x-forwarded-proto") === "http") {
    const url = req.nextUrl.clone();
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|img/|favicon.ico).*)"],
};
