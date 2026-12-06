// Reserva de horario.
//
// DOS RAMAS, según content/productos.ts → COBRO_EN_LINEA:
//
// · GRATUITA (vigente): la primera llamada no cuesta. Se valida, se confirma
//   la cita al momento en Postgres (reservar_llamada), se mandan los correos y
//   se devuelve el enlace firmado de la página de confirmación.
//
// · CON COBRO (archivada): lo que sigue, intacto.
//
// Flujo: validar → comprobar que el horario sigue ofertable PARA ESE SERVICIO →
// reservar de forma atómica en Postgres (retención de 20 min) → crear la
// Checkout Session con el folio dentro → devolver la URL de pago. La cita NO
// queda confirmada aquí: la confirma el webhook cuando Stripe avisa que el pago
// se completó.
//
// El precio lo decide el servidor a partir del id de servicio y del catálogo de
// content/productos.ts. Cualquier importe que mande el navegador se ignora.

import { after, NextResponse, type NextRequest } from "next/server";
import { HOLD_MINUTES, isSlotOffered, nuevoFolio } from "@/lib/booking";
import { asuntoCorreoCliente, asuntoCorreoInterno, correoCliente, correoInterno } from "@/lib/correos-cita";
import { firmarFolio } from "@/lib/firma-cita";
import { sendMail } from "@/lib/mailer";
import { db, dbReady, fn, t, type Appointment } from "@/lib/db";
import { cobroDisponible, precioDe } from "@/lib/pricing";
import { promoAplicaA } from "@/lib/promo-server";
import { stripe, stripeReady } from "@/lib/stripe";
import { siteUrlDesde } from "@/lib/site-url";
import { reservaSchema } from "@/lib/validation";
import { COBRO_EN_LINEA, creditoVigenciaDias, llamadaGratuita } from "@content/productos";
import { site } from "@content/site";

/** Todas las asesorías son por videollamada: no se acepta otra modalidad del cliente. */
const MODALIDAD = site.modalidad;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

const rateLimited = (ip: string) => {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) return true;
  list.push(now);
  hits.set(ip, list);
  return false;
};

// La dirección de regreso se deduce de la petición si falta la variable: antes
// caía en localhost y Stripe mandaba al comprador ahí después de pagar.

const errorDeCampos = (issues: readonly { path: readonly PropertyKey[]; message: string }[]) => {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= issue.message;
  }
  return NextResponse.json({ ok: false, error: "Revisa los campos marcados.", fields }, { status: 422 });
};

/**
 * Llamada de acercamiento gratuita: queda confirmada al momento.
 *
 * La trampa antispam VUELVE aquí, y con razón: reservar ya no cuesta, así que
 * un bot sí puede llenar la agenda. El campo se llama `ref_interna` porque el
 * nombre anterior ("empresa_web") lo rellenaba solo el autocompletado de
 * Chrome y se tragaba reservas reales. Si salta, se responde como si todo
 * hubiera ido bien, sin datos, y queda registrado.
 */
async function reservarGratis(req: NextRequest, siteUrl: string) {
  if (!dbReady) {
    console.error("[reservas] Falta DATABASE_URL.");
    return NextResponse.json(
      { ok: false, error: "La agenda en línea no está disponible en este momento. Escríbenos por los canales de contacto." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  if ((body as { ref_interna?: string })?.ref_interna) {
    console.warn("[reservas] Descartada por la trampa antispam.");
    return NextResponse.json({ ok: true, confirmacion: "/consulta/confirmacion" });
  }

  // El servicio lo fija el servidor: hoy solo existe la llamada gratuita, sea
  // cual sea el id que mande el navegador.
  const parsed = reservaSchema.safeParse({ ...(body as object), producto: llamadaGratuita.id });
  if (!parsed.success) return errorDeCampos(parsed.error.issues);
  const data = parsed.data;
  const producto = llamadaGratuita;

  if (!(await isSlotOffered(data.slot, producto.leadMinutos))) {
    return NextResponse.json(
      { ok: false, error: "Ese horario ya no está disponible. Elige otro, por favor.", campo: "slot" },
      { status: 409 },
    );
  }

  const slotStart = new Date(data.slot);
  const slotEnd = new Date(slotStart.getTime() + producto.duracionMinutos * 60_000);
  const sql = db();
  let cita: Appointment;
  try {
    const [fila] = await sql<Appointment[]>`
      select * from ${sql.unsafe(fn("reservar_llamada"))}(
        ${nuevoFolio()}, ${data.origen}, ${slotStart}, ${slotEnd},
        ${data.nombre}, ${data.correo}, ${data.telefono}, ${data.asunto}, ${MODALIDAD},
        ${data.entidad || null}, ${data.municipio || null}, ${data.descripcion || null}, ${data.urgente || null},
        ${process.env.PRIVACY_NOTICE_VERSION ?? "pendiente"}, ${sql.json(data.utm ?? {})},
        ${producto.id}, ${data.situacion || null}
      )`;
    if (!fila?.id) {
      return NextResponse.json(
        { ok: false, error: "Ese horario acaba de ocuparse. Elige otro, por favor.", campo: "slot" },
        { status: 409 },
      );
    }
    cita = fila;
  } catch (err) {
    if (err instanceof Error && err.message.includes("telefono_con_cita")) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Ya tienes una llamada agendada con este teléfono. Si necesitas moverla, usa el enlace de tu correo de confirmación.",
          campo: "telefono",
        },
        { status: 409 },
      );
    }
    console.error("[reservas] Error al agendar la llamada", err);
    return NextResponse.json({ ok: false, error: "No pudimos agendar tu llamada. Inténtalo de nuevo." }, { status: 500 });
  }

  // Los correos salen después de responder: la persona no espera a Resend.
  after(async () => {
    await Promise.all([
      sendMail({
        to: cita.correo,
        subject: asuntoCorreoCliente(cita),
        html: correoCliente(cita, siteUrl),
        idempotencyKey: `cita-cliente-${cita.folio}`,
      }),
      sendMail({
        subject: asuntoCorreoInterno(cita),
        html: correoInterno(cita, siteUrl),
        replyTo: cita.correo,
        idempotencyKey: `cita-interno-${cita.folio}`,
      }),
    ]);
  });

  const firma = firmarFolio(cita.folio);
  return NextResponse.json({
    ok: true,
    folio: cita.folio,
    confirmacion: `/consulta/confirmacion?folio=${encodeURIComponent(cita.folio)}${firma ? `&k=${firma}` : ""}`,
  });
}

export async function POST(req: NextRequest) {
  const siteUrl = () => siteUrlDesde(req.headers);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "0.0.0.0";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Demasiadas solicitudes. Inténtalo más tarde." }, { status: 429 });
  }

  if (!COBRO_EN_LINEA) return reservarGratis(req, siteUrl());

  if (!dbReady || !stripeReady() || !cobroDisponible()) {
    console.error("[reservas] Falta configuración: base de datos o Stripe.");
    return NextResponse.json(
      { ok: false, error: "La reserva en línea no está disponible en este momento. Escríbenos por los canales de contacto." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  // AQUÍ HABÍA UNA TRAMPA ANTISPAM Y SE QUITÓ A PROPÓSITO.
  //
  // Devolvía { ok: true, url: <portada del sitio> } cuando llegaba relleno un
  // campo oculto llamado "empresa_web". El autocompletado de Chrome clasifica
  // ese nombre como "organización" y lo rellena solo, así que a quien tuviera
  // una empresa guardada en el navegador el botón "Pagar y confirmar mi cita"
  // lo mandaba a la portada en vez de a Stripe. Sin error, sin registro, sin
  // manera de que el comprador ni nosotros lo supiéramos. Venta perdida.
  //
  // No se reemplaza por otra trampa porque en este formulario no hace falta:
  // reservar exige pagar, así que el spam le cuesta dinero al spammer, y el
  // límite de 8 peticiones por IP cada 10 minutos ya acota lo único abusable,
  // que es retener horarios 20 minutos sin pagarlos.

  const parsed = reservaSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return NextResponse.json({ ok: false, error: "Revisa los campos marcados.", fields }, { status: 422 });
  }

  const data = parsed.data;

  // Precio y anticipación: los decide el servidor, nunca el cliente.
  //
  // La promoción se comprueba AQUÍ releyendo la cookie firmada: si expiró, se
  // cobra el precio normal aunque el navegador siga mostrando el de oferta. Es
  // lo que hace que el reloj sea verdad y no decoración.
  const promoVigente = await promoAplicaA(data.producto);
  const precio = precioDe(data.producto, promoVigente);
  const producto = precio.producto;

  // El horario debe seguir siendo ofertable para ESTE servicio: el prioritario
  // exige 48 h de anticipación, así que un horario válido para la asesoría
  // puede no serlo para él.
  if (!(await isSlotOffered(data.slot, producto.leadMinutos))) {
    return NextResponse.json(
      {
        ok: false,
        error:
          producto.leadMinutos > 24 * 60
            ? "Ese horario ya no está disponible para este servicio. Recuerda que se agenda con al menos 48 horas de anticipación."
            : "Ese horario ya no está disponible. Elige otro, por favor.",
        campo: "slot",
      },
      { status: 409 },
    );
  }

  const slotStart = new Date(data.slot);
  const slotEnd = new Date(slotStart.getTime() + producto.duracionMinutos * 60_000);
  const folio = nuevoFolio();

  // Reserva atómica: la función de Postgres expira los holds vencidos e inserta
  // la cita solo si el horario sigue libre.
  const sql = db();
  let cita: Appointment;
  try {
    const [fila] = await sql<Appointment[]>`
      select * from ${sql.unsafe(fn("reservar_slot"))}(
        ${folio}, ${data.origen}, ${slotStart}, ${slotEnd}, ${HOLD_MINUTES},
        ${data.nombre}, ${data.correo}, ${data.telefono}, ${data.asunto},
        ${MODALIDAD}, ${data.entidad || null}, ${data.municipio || null},
        ${data.descripcion || null}, ${data.urgente || null}, ${null},
        ${precio.centavos}, ${precio.moneda}, ${precio.conPromo},
        ${process.env.PRIVACY_NOTICE_VERSION ?? "pendiente"}, ${sql.json(data.utm ?? {})},
        ${producto.id}, ${data.situacion || null}, ${creditoVigenciaDias}
      )`;
    if (!fila?.id) {
      return NextResponse.json(
        { ok: false, error: "Ese horario acaba de ocuparse. Elige otro, por favor.", campo: "slot" },
        { status: 409 },
      );
    }
    cita = fila;
  } catch (err) {
    console.error("[reservas] Error al reservar", err);
    return NextResponse.json({ ok: false, error: "No pudimos apartar el horario. Inténtalo de nuevo." }, { status: 500 });
  }

  const volverA = data.origen === "landing" ? "/consulta/agendar" : "/agenda";
  // El id de precio ya viene resuelto según la promoción.
  const priceId = precio.priceId;

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "es",
      customer_email: data.correo,
      client_reference_id: cita.folio,
      // La sesión caduca con la retención del horario: si no paga, se libera.
      expires_at: Math.floor(Date.now() / 1000) + Math.max(30, HOLD_MINUTES) * 60,
      line_items: [
        priceId
          ? { price: priceId, quantity: 1 }
          : {
              quantity: 1,
              price_data: {
                currency: precio.moneda.toLowerCase(),
                unit_amount: precio.centavos,
                product_data: {
                  name: `${producto.nombre} · VERITUM`,
                  description: `Sesión de hasta ${producto.duracionMinutos} minutos. Folio ${cita.folio}.`,
                },
              },
            },
      ],
      metadata: {
        appointment_id: cita.id,
        folio: cita.folio,
        origen: cita.origen,
        producto: producto.id,
        situacion: data.situacion || "",
        promo: String(precio.conPromo),
        slot_start: cita.slot_start.toISOString(),
      },
      payment_intent_data: {
        metadata: { appointment_id: cita.id, folio: cita.folio, producto: producto.id },
      },
      success_url: `${siteUrl()}/consulta/confirmacion?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}${volverA}?pago=cancelado&folio=${cita.folio}`,
    });

    await sql`update ${t("appointments")} set stripe_session_id = ${session.id} where id = ${cita.id}`;

    return NextResponse.json({ ok: true, url: session.url, folio: cita.folio });
  } catch (err) {
    console.error("[reservas] Error al crear la sesión de pago", err);
    // Liberamos el horario: no tiene sentido retenerlo si no hay cobro.
    await sql`update ${t("appointments")} set status = 'cancelada' where id = ${cita.id}`;
    return NextResponse.json({ ok: false, error: "No pudimos iniciar el pago. Inténtalo de nuevo." }, { status: 502 });
  }
}
