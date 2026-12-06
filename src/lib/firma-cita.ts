import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Firma del enlace de confirmación de una cita gratuita.
//
// La página de confirmación muestra nombre, fecha y folio. Sin firma, bastaría
// con ir probando folios en la URL para ver las citas de otras personas. El
// enlace lleva ?folio=VER-XXXXXX&k=<firma> y solo se muestran los datos si la
// firma corresponde a ese folio.

const secreto = () => process.env.PORTAL_SESSION_SECRET?.trim() || process.env.PANEL_SESSION_SECRET?.trim() || "";

export const firmaCitaDisponible = () => secreto().length >= 32;

export const firmarFolio = (folio: string): string | null =>
  firmaCitaDisponible()
    ? createHmac("sha256", secreto()).update(`cita:${folio}`).digest("base64url").slice(0, 32)
    : null;

export const firmaValida = (folio: string, firma: string | undefined | null): boolean => {
  const esperada = firmarFolio(folio);
  if (!esperada || !firma || firma.length !== esperada.length) return false;
  return timingSafeEqual(Buffer.from(esperada), Buffer.from(firma));
};
