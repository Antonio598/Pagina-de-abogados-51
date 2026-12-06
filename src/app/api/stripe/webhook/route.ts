// Webhook de Stripe: el pago es lo que confirma la cita.
//
// - Verifica la firma con el cuerpo crudo.
// - Es idempotente: cada evento se registra en `stripe_events` y no se procesa
//   dos veces (un reintento de Stripe no duplica citas ni correos).
// - Al confirmar, envía correo al cliente y a VERITUM.
//
// URL en producción: https://<dominio>/api/stripe/webhook

import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { asuntoCorreoCliente, asuntoCorreoInterno, correoCliente, correoInterno } from "@/lib/correos-cita";
import { db, dbReady, t, type Appointment } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { siteUrlDesde } from "@/lib/site-url";
import { stripe, stripeReady } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Los correos viven en src/lib/correos-cita.ts: también los manda la reserva
// gratuita. Los enlaces tienen que apuntar al dominio real, y Stripe llama al
// webhook por la dirección pública, así que su Host sirve de respaldo.
const confirmar = async (session: Stripe.Checkout.Session, siteUrl: string) => {
  const appointmentId = session.metadata?.appointment_id;
  if (!appointmentId) {
    console.error("[webhook] Sesión sin appointment_id", session.id);
    return;
  }

  const sql = db();
  const intent = typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);

  const [cita] = await sql<Appointment[]>`
    update ${t("appointments")}
       set status = 'pagada',
           paid_at = now(),
           hold_expires_at = null,
           stripe_session_id = ${session.id},
           stripe_payment_intent = ${intent},
           precio_centavos = coalesce(${session.amount_total ?? null}::int, precio_centavos)
     where id = ${appointmentId} and status <> 'pagada'
     returning *`;

  if (!cita) return; // ya estaba pagada: nada que hacer
  await Promise.all([
    // La clave de idempotencia la respeta Resend 24 h: aunque Stripe reintente
    // el evento y se colara una carrera, el cliente no recibe dos confirmaciones.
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
  console.info("[webhook] Cita confirmada", { folio: cita.folio, slot: cita.slot_start });
};

const liberar = async (session: Stripe.Checkout.Session) => {
  const appointmentId = session.metadata?.appointment_id;
  if (!appointmentId) return;
  await db()`
    update ${t("appointments")} set status = 'expirada'
     where id = ${appointmentId} and status = 'pendiente_pago'`;
};

export async function POST(req: NextRequest) {
  const siteUrl = siteUrlDesde(req.headers);

  if (!stripeReady() || !dbReady || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("[webhook] Falta STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET o DATABASE_URL.");
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const firma = req.headers.get("stripe-signature");
  if (!firma) return NextResponse.json({ ok: false, error: "Sin firma." }, { status: 400 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, firma, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("[webhook] Firma inválida", err);
    return NextResponse.json({ ok: false, error: "Firma inválida." }, { status: 400 });
  }

  // Idempotencia: si el id ya está registrado, Stripe está reintentando.
  try {
    const filas = await db()`
      insert into ${t("stripe_events")} (id, tipo) values (${event.id}, ${event.type})
      on conflict (id) do nothing
      returning id`;
    if (filas.length === 0) return NextResponse.json({ ok: true, repetido: true });
  } catch (err) {
    console.error("[webhook] No se pudo registrar el evento", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        if (session.payment_status === "paid") await confirmar(session, siteUrl);
        break;
      }
      case "checkout.session.async_payment_succeeded":
        await confirmar(event.data.object, siteUrl);
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        await liberar(event.data.object);
        break;
      default:
        break;
    }
  } catch (err) {
    console.error("[webhook] Error al procesar", event.type, err);
    // Se borra el registro para que el reintento de Stripe pueda volver a entrar.
    await db()`delete from ${t("stripe_events")} where id = ${event.id}`;
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
