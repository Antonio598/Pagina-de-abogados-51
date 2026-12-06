import "server-only";
import { db, t } from "./db";
import { getSesionPortal, type SesionPortal } from "./portal-auth";
import { rfcValido } from "./rfc";
import { normalizarTelefono } from "./seguimiento";

// Acceso al portal del cliente: teléfono + RFC, dados de alta por el despacho
// en el panel (tabla portal_accesos).

export type CitaPortal = {
  id: string;
  folio: string;
  nombre: string;
  telefono: string;
  situacion: string | null;
  producto_id: string | null;
  slot_start: Date;
  status: string;
  enlace_sesion: string | null;
};

export type AccesoPortal = {
  id: string;
  telefono_normalizado: string;
  rfc: string;
  nombre: string | null;
  activo: boolean;
};

/**
 * Forma del folio que genera `nuevoFolio()`: VER- más 6 caracteres. El portal
 * ya no lo usa, pero sí /mi-cita, solicitudes.ts y la página de confirmación.
 */
export const FOLIO_RE = /^VER-[A-Z0-9]{6}$/;

/**
 * Busca el alta por teléfono Y RFC en UNA sola consulta, solo si está activa.
 *
 * Que los dos predicados vayan juntos es deliberado: el coste y el resultado
 * son idénticos para "teléfono sin alta" y para "teléfono correcto con RFC
 * equivocado", así que la respuesta no sirve para averiguar quién es cliente.
 */
export const buscarAccesoPortal = async (telefono: string, rfc: string): Promise<AccesoPortal | null> => {
  const tel = normalizarTelefono(telefono ?? "");
  const r = rfcValido(rfc ?? "");
  // Si la forma no cuadra se devuelve lo mismo que si no existiera, sin consultar.
  if (!tel || !r) return null;

  const [fila] = await db()<AccesoPortal[]>`
    update ${t("portal_accesos")}
       set ultimo_acceso_at = now()
     where telefono_normalizado = ${tel} and rfc = ${r} and activo
     returning id, telefono_normalizado, rfc, nombre, activo`;
  return fila ?? null;
};

/** ¿Sigue activa el alta de esta sesión? Una revocación corta el acceso al momento. */
const accesoVigente = async (s: SesionPortal): Promise<AccesoPortal | null> => {
  const [fila] = await db()<AccesoPortal[]>`
    select id, telefono_normalizado, rfc, nombre, activo
      from ${t("portal_accesos")}
     where id = ${s.acc}::uuid and telefono_normalizado = ${s.tel} and activo
     limit 1`;
  return fila ?? null;
};

/**
 * La sesión del portal, solo si la firma es buena Y el alta sigue activa.
 * Es lo que deben usar las páginas y las rutas del portal.
 */
export const sesionPortalVigente = async (): Promise<(SesionPortal & { acceso: AccesoPortal }) | null> => {
  const s = await getSesionPortal();
  if (!s) return null;
  const acceso = await accesoVigente(s).catch((err) => {
    console.error("[portal] No se pudo comprobar el acceso", err);
    return null;
  });
  return acceso ? { ...s, acceso } : null;
};

/**
 * La cita confirmada más reciente de ese teléfono, si la hay: da la fecha de
 * la sesión y la situación que elige el checklist. Un cliente con acceso puede
 * no tener ninguna cita (el despacho lo dio de alta directamente).
 */
export const citaReciente = async (tel: string): Promise<CitaPortal | null> => {
  const [fila] = await db()<CitaPortal[]>`
    select id, folio, nombre, telefono, situacion, producto_id, slot_start, status, enlace_sesion
      from ${t("appointments")}
     where right(regexp_replace(telefono, '[^0-9]', '', 'g'), 10) = ${tel}
       and status = 'pagada'
     order by (slot_start >= now()) desc, abs(extract(epoch from (slot_start - now()))) asc
     limit 1`;
  return fila ?? null;
};
