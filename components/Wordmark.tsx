import { clinic } from "@/data/clinic";

/**
 * Wordmark monumental: un SVG con `textLength` para que el nombre ocupe
 * exactamente el ancho del contenedor a cualquier tamaño de pantalla.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1000 196"
      className={`block w-full select-none ${className}`}
      role="img"
      aria-label={clinic.name}
    >
      <text
        x="0"
        y="190"
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        style={{ fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: 262, letterSpacing: "-0.04em" }}
      >
        {clinic.name.toUpperCase()}
      </text>
    </svg>
  );
}

export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25">
      <rect x="0.625" y="0.625" width="30.75" height="30.75" rx="9" />
      <path d="M11.4 8.5c-2 0-3.1 1.6-3.1 3.6 0 1.9.8 3 1.2 4.8.5 2 .7 4.8 2.1 4.8 1.2 0 1.2-3.6 3.4-3.6s2.2 3.6 3.4 3.6c1.4 0 1.6-2.8 2.1-4.8.4-1.8 1.2-2.9 1.2-4.8 0-2-1.1-3.6-3.1-3.6-1.4 0-2.1.8-3.6.8s-2.2-.8-3.6-.8Z" />
    </svg>
  );
}
