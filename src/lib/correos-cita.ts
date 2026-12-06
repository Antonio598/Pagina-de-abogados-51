import "server-only";

// Correos de cita confirmada, para el cliente y para el despacho.
//
// Vivían dentro del webhook de Stripe. Salieron de ahí cuando la primera
// llamada pasó a ser gratuita: ahora los manda también /api/reservas, sin
// pago de por medio. Un archivo de ruta solo debe exportar sus manejadores, y
// la dirección del sitio entra como parámetro en vez de una variable de módulo
// que cada petición reescribía.
//
// Una cita es "gratuita" cuando su importe es 0: no lleva importe ni crédito.

import { formatDateOnly, formatDateTimeLong, SLOT_MINUTES } from "@/lib/booking";
import type { Appointment } from "@/lib/db";
import { filas, layout } from "@/lib/mailer";
import { formatMoney } from "@/lib/pricing";
import { process as proceso } from "@content/process";
import { site } from "@content/site";
import { creditoRepresentacion, productoPorId, situacionLabel } from "@content/productos";
import { checklistDe } from "@content/portal";

const areaLabel: Record<string, string> = {
  familiar: "Derecho familiar",
  laboral: "Derecho laboral",
  empresa: "Asesoría para empresas",
  civil: "Derecho civil y contratos",
  otro: "Otro",
};

export const esGratuita = (cita: Appointment) => cita.precio_centavos === 0;

const enlaceDe = (cita: Appointment) => cita.enlace_sesion ?? process.env.MEETING_URL?.trim() ?? null;

const fecha = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "America/Mexico_City" }).format(d) : null;

export const asuntoCorreoCliente = (cita: Appointment) =>
  esGratuita(cita)
    ? `Tu llamada gratuita está confirmada · ${cita.folio}`
    : `Tu asesoría está confirmada · ${cita.folio}`;

export const asuntoCorreoInterno = (cita: Appointment) =>
  esGratuita(cita) ? `[VERITUM] Llamada agendada · ${cita.folio}` : `[VERITUM] Cita pagada · ${cita.folio}`;

export const correoCliente = (cita: Appointment, siteUrl: string) => {
  const gratuita = esGratuita(cita);
  const producto = productoPorId(cita.producto_id);
  const enlace = enlaceDe(cita);
  const checklist = checklistDe(cita.situacion);
  const portalUrl = `${siteUrl}/portal`;

  // Si la cita trae situación, el checklist de su situación es más útil que la
  // lista genérica de "qué preparar" del sitio.
  const preparar = cita.situacion
    ? { titulo: checklist.titulo, items: [...checklist.necesario] }
    : { titulo: proceso.prepare.title, items: [...proceso.prepare.bullets] };

  const saludo = gratuita
    ? `Hola ${cita.nombre.split(" ")[0]}: tu llamada de acercamiento quedó agendada. No tiene costo y no te compromete a nada.`
    : `Hola ${cita.nombre.split(" ")[0]}: recibimos tu pago y tu sesión quedó reservada.`;

  const datos: Record<string, string | null | undefined> = {
    Folio: cita.folio,
    Servicio: producto?.nombre ?? areaLabel[cita.area] ?? cita.area,
    Situación: situacionLabel(cita.situacion),
    Fecha: formatDateTimeLong(cita.slot_start),
    Duración: `hasta ${producto?.duracionMinutos ?? SLOT_MINUTES} minutos`,
    Modalidad: cita.modalidad,
    ...(gratuita ? { Costo: "Sin costo" } : { Importe: formatMoney(cita.precio_centavos, cita.moneda) }),
  };

  return layout(
    gratuita ? "Tu llamada está confirmada" : "Tu asesoría está confirmada",
    `
    <p style="margin:0 0 16px">${saludo}</p>
    <table style="border-collapse:collapse;width:100%;margin-bottom:20px">
      ${filas(datos)}
    </table>

    <p style="margin:0 0 8px;color:#0D224C;font-weight:600">Tu videollamada</p>
    <p style="margin:0 0 20px;color:#292A2D">${
      enlace
        ? `Entra a esta dirección a la hora de tu cita:<br><a href="${enlace}" style="color:#0D224C">${enlace}</a>`
        : "Te enviaremos el enlace de la videollamada por correo antes de tu cita."
    }</p>

    ${
      gratuita
        ? `
    <p style="margin:0 0 8px;color:#0D224C;font-weight:600">Qué es esta llamada</p>
    <p style="margin:0 0 20px;color:#292A2D">
      Es una llamada de acercamiento inicial: conocemos tu situación, te decimos si podemos ayudarte y te explicamos
      el siguiente paso. Si decides seguir, te presentamos el alcance y los honorarios por escrito antes de empezar.
    </p>`
        : `
    ${producto?.requiereDocumentos ? `
    <p style="margin:0 0 8px;color:#0D224C;font-weight:600">Sube tu documentación</p>
    <p style="margin:0 0 12px;color:#292A2D">
      Te daremos acceso a tu portal (<a href="${portalUrl}" style="color:#0D224C">${portalUrl}</a>) para que cargues
      lo que tengas de tu asunto antes de la sesión.
    </p>
    ` : ""}`
    }

    <p style="margin:0 0 8px;color:#0D224C;font-weight:600">${preparar.titulo}</p>
    <ul style="margin:0 0 20px;padding-left:18px;color:#292A2D">
      ${preparar.items.map((b) => `<li style="margin-bottom:6px">${b}</li>`).join("")}
    </ul>

    ${
      gratuita
        ? ""
        : `
    <div style="border-left:3px solid #CA9E32;padding:12px 16px;background:#F7F4ED;margin-bottom:20px">
      <p style="margin:0 0 6px;color:#0D224C;font-weight:600">${creditoRepresentacion.titulo}</p>
      <p style="margin:0 0 8px;color:#292A2D">${creditoRepresentacion.texto}</p>
      <p style="margin:0;color:#292A2D">
        Importe a descontar: <strong>${formatMoney(cita.precio_centavos, cita.moneda)}</strong>${
          fecha(cita.credito_vence_at) ? ` · vigente hasta el ${fecha(cita.credito_vence_at)}` : ""
        }
      </p>
    </div>`
    }

    <div style="border-top:1px solid #E5E1D8;padding-top:16px;margin-bottom:20px">
      <p style="margin:0 0 6px;color:#0D224C;font-weight:600">Si necesitas cancelar o mover tu cita</p>
      <p style="margin:0 0 6px;color:#292A2D">
        Solicítalo aquí: <a href="${siteUrl}/mi-cita?folio=${encodeURIComponent(cita.folio)}" style="color:#0D224C">${siteUrl}/mi-cita</a>
      </p>
      <p style="margin:0;color:#292A2D">
        Recibimos tu solicitud y te confirmamos por correo.
        <strong>Tu horario no se libera hasta que la confirmemos.</strong>
      </p>
    </div>

    <p style="margin:0 0 16px;color:#292A2D">${proceso.note.text}</p>
    <p style="margin:0;color:#292A2D">${site.tagline}</p>`,
  );
};

export const correoInterno = (cita: Appointment, siteUrl: string) => {
  const gratuita = esGratuita(cita);
  return layout(
    gratuita ? `Llamada agendada · ${cita.folio}` : `Cita pagada · ${cita.folio}`,
    `<table style="border-collapse:collapse;width:100%">
      ${filas({
        Folio: cita.folio,
        Origen: cita.origen,
        Servicio: productoPorId(cita.producto_id)?.nombre,
        Situación: situacionLabel(cita.situacion),
        Fecha: formatDateTimeLong(cita.slot_start),
        Área: areaLabel[cita.area] ?? cita.area,
        Modalidad: cita.modalidad,
        Nombre: cita.nombre,
        Correo: cita.correo,
        Teléfono: cita.telefono,
        Entidad: cita.entidad,
        Municipio: cita.municipio,
        "Fecha próxima": cita.fecha_proxima ? formatDateOnly(cita.fecha_proxima) : null,
        Descripción: cita.descripcion,
        ...(gratuita
          ? { Costo: "Llamada gratuita" }
          : {
              Importe: formatMoney(cita.precio_centavos, cita.moneda),
              "Crédito vigente hasta": fecha(cita.credito_vence_at),
              "Pago (Stripe)": cita.stripe_payment_intent,
            }),
        "Enlace de sesión": enlaceDe(cita) ?? "SIN DEFINIR",
        Panel: `${siteUrl}/panel/citas?f=todas&cita=${cita.id}`,
      })}
    </table>`,
  );
};
