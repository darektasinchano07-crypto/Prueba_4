/**
 * Idiomas de la web. Español en "/" y inglés en "/en".
 * `localHref` convierte una ruta interna ("/", "/#precios", "/reservar?x=1")
 * en la del idioma indicado.
 */
export type Lang = "es" | "en";
export const LANGS: Lang[] = ["es", "en"];

export const htmlLang: Record<Lang, string> = { es: "es-US", en: "en-US" };

export function localHref(lang: Lang, path: string) {
  if (lang === "es") return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#")) return `/en${path.slice(1)}`;
  if (path.startsWith("/")) return `/en${path}`;
  return path;
}

/** La misma página en el otro idioma (para el selector ES/EN). */
export function switchHref(to: Lang, pathname: string, search = "") {
  const base = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  return localHref(to, base) + search;
}
