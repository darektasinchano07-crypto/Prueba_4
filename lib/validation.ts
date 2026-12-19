/** Reglas de validación compartidas por cliente y servidor. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const LIMITS = { name: 80, phone: 20, email: 254, notes: 500 } as const;
