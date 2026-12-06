import "server-only";
import { db, t } from "./db";
import { rfcValido } from "./rfc";
import { normalizarTelefono } from "./seguimiento";

// Altas del portal del cliente, gestionadas desde /panel/accesos.

export type FilaAcceso = {
  id: string;
  telefono_normalizado: string;
  rfc: string;
  nombre: string | null;
  notas: string | null;
  activo: boolean;
  creado_por: string;
  ultimo_acceso_at: Date | null;
  created_at: Date;
  documentos: number;
};

export type ResultadoAlta = { ok: true } | { ok: false; error: "telefono" | "rfc" | "db" };

/**
 * Da de alta (o reactiva y actualiza) el acceso de un teléfono. Un teléfono
 * tiene un solo acceso: volver a registrarlo cambia su RFC y lo reactiva.
 */
export const darAcceso = async (datos: {
  telefono: string;
  rfc: string;
  nombre?: string;
  notas?: string;
  autor: string;
}): Promise<ResultadoAlta> => {
  const tel = normalizarTelefono(datos.telefono);
  if (!tel) return { ok: false, error: "telefono" };
  const rfc = rfcValido(datos.rfc);
  if (!rfc) return { ok: false, error: "rfc" };
  const nombre = datos.nombre?.trim().slice(0, 160) || null;
  const notas = datos.notas?.trim().slice(0, 500) || null;

  try {
    await db()`
      insert into ${t("portal_accesos")} (telefono_normalizado, rfc, nombre, notas, activo, creado_por)
      values (${tel}, ${rfc}, ${nombre}, ${notas}, true, ${datos.autor})
      on conflict (telefono_normalizado) do update
        set rfc = excluded.rfc,
            nombre = coalesce(excluded.nombre, ${t("portal_accesos")}.nombre),
            notas = coalesce(excluded.notas, ${t("portal_accesos")}.notas),
            activo = true`;
    return { ok: true };
  } catch (err) {
    console.error("[accesos] No se pudo dar de alta", err);
    return { ok: false, error: "db" };
  }
};

export const cambiarEstadoAcceso = async (id: string, activo: boolean) => {
  await db()`update ${t("portal_accesos")} set activo = ${activo} where id = ${id}::uuid`;
};

export const listarAccesos = async (q: string): Promise<FilaAcceso[]> => {
  const sql = db();
  const digitos = q.replace(/\D/g, "");
  // Con menos de tres dígitos no se compara contra el teléfono: '%%' coincidiría con todo.
  const porTelefono = digitos.length >= 3 ? `%${digitos}%` : null;
  const porTexto = q.trim() === "" ? null : `%${q.trim().toUpperCase()}%`;
  return sql<FilaAcceso[]>`
    select a.id, a.telefono_normalizado, a.rfc, a.nombre, a.notas, a.activo, a.creado_por,
           a.ultimo_acceso_at, a.created_at,
           (select count(*)::int from ${t("documentos")} d
             where d.telefono_normalizado = a.telefono_normalizado and d.eliminado_at is null) as documentos
      from ${t("portal_accesos")} a
     where ${porTexto}::text is null
        or upper(coalesce(a.nombre, '')) like ${porTexto}
        or a.rfc like ${porTexto}
        or (${porTelefono}::text is not null and a.telefono_normalizado like ${porTelefono})
     order by a.activo desc, a.created_at desc
     limit 200`;
};
