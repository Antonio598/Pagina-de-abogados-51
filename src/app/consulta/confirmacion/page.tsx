import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Video } from "lucide-react";
import { ConfirmacionEstado } from "@/components/landing/ConfirmacionEstado";
import { EventoConfirmada } from "@/components/landing/EventoConfirmada";
import { formatDateTimeLong } from "@/lib/booking";
import { db, dbReady, t, type Appointment } from "@/lib/db";
import { firmaValida } from "@/lib/firma-cita";
import { FOLIO_RE } from "@/lib/portal";
import { checklistDe } from "@content/portal";
import { COBRO_EN_LINEA, llamadaGratuita } from "@content/productos";

export const metadata: Metadata = {
  title: "Confirmación · VERITUM",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Dos confirmaciones:
//   · ?session_id=…  → cobro archivado: se espera al webhook de Stripe.
//   · ?folio=…&k=…   → llamada gratuita: ya está confirmada al llegar aquí.
// Los datos de la cita solo se enseñan si la firma corresponde al folio, para
// que nadie pueda ver citas ajenas probando folios en la URL.

const citaFirmada = async (folio: string | undefined, firma: string | undefined) => {
  if (!dbReady || !folio || !FOLIO_RE.test(folio) || !firmaValida(folio, firma)) return null;
  try {
    const [cita] = await db()<Appointment[]>`
      select * from ${t("appointments")} where folio = ${folio} and status = 'pagada' limit 1`;
    return cita ?? null;
  } catch (err) {
    console.error("[confirmacion] No se pudo leer la cita", err);
    return null;
  }
};

export default async function ConfirmacionPage({ searchParams }: PageProps<"/consulta/confirmacion">) {
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : undefined;

  if (sessionId || COBRO_EN_LINEA) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ConfirmacionEstado sessionId={sessionId} />
      </div>
    );
  }

  const folio = typeof sp.folio === "string" ? sp.folio.toUpperCase() : undefined;
  const cita = await citaFirmada(folio, typeof sp.k === "string" ? sp.k : undefined);
  const checklist = checklistDe(cita?.situacion);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 lg:py-20">
      <EventoConfirmada folio={cita?.folio} />
      <div className="anim-rise">
        <CheckCircle2 className="size-11 text-azul" strokeWidth={1.5} aria-hidden />
        <h1 className="font-display type-h1 mt-4 text-balance text-azul">
          {cita ? `${cita.nombre.split(" ")[0]}, tu llamada está confirmada` : "Tu llamada está confirmada"}
        </h1>
        <p className="mt-4 text-[1.05rem] text-carbon/85">
          Te enviamos un correo con los detalles. Si no lo ves en unos minutos, revisa la carpeta de no deseados.
        </p>

        {cita && (
          <dl className="mt-7 divide-y divide-gris rounded-brand border border-gris bg-blanco">
            <div className="flex items-center justify-between gap-4 p-4">
              <dt className="eyebrow">Cuándo</dt>
              <dd className="text-right text-[0.98rem] text-carbon/90">{formatDateTimeLong(cita.slot_start)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 p-4">
              <dt className="eyebrow">Duración</dt>
              <dd className="text-[0.98rem] text-carbon/90">{llamadaGratuita.duracionMinutos} minutos · sin costo</dd>
            </div>
            <div className="flex items-center justify-between gap-4 p-4">
              <dt className="eyebrow">Folio</dt>
              <dd className="font-display text-[1.15rem] tabular-nums text-azul">{cita.folio}</dd>
            </div>
          </dl>
        )}

        <div className="mt-8 flex gap-3 rounded-brand border border-dorado bg-blanco p-5">
          <Video className="mt-0.5 size-5 shrink-0 text-dorado-2" strokeWidth={1.75} aria-hidden />
          <p className="text-[0.95rem] text-carbon/90">
            Es una <strong className="text-azul">videollamada de acercamiento inicial</strong>: conocemos tu situación, te
            decimos si podemos ayudarte y te explicamos el siguiente paso. Te enviamos el enlace por correo antes de la
            hora.
          </p>
        </div>

        <h2 className="font-display type-h3 mt-8 flex items-center gap-2 text-azul">
          <CalendarCheck className="size-5 text-dorado-2" strokeWidth={1.75} aria-hidden />
          {checklist.titulo}
        </h2>
        <ul className="mt-4 space-y-2.5">
          {checklist.necesario.map((b) => (
            <li key={b} className="flex items-start gap-3 text-[0.95rem] text-carbon/90">
              <span className="mt-[0.65em] h-px w-4 shrink-0 bg-dorado" aria-hidden />
              {b}
            </li>
          ))}
        </ul>

        {cita && (
          <p className="mt-8 text-sm text-carbon/85">
            ¿Necesitas cancelar o mover tu llamada?{" "}
            <Link
              href={`/mi-cita?folio=${encodeURIComponent(cita.folio)}`}
              className="link-text inline-flex min-h-10 items-center font-medium"
            >
              Solicítalo aquí
            </Link>
          </p>
        )}

        <div className="mt-6 rounded-brand bg-azul p-6 text-blanco">
          <p className="font-display text-[1.2rem]">Mientras tanto, conócenos</p>
          <p className="mt-2 text-[0.95rem] text-blanco/85">
            Quiénes somos, cómo trabajamos y nuestra biblioteca de artículos sobre derecho laboral.
          </p>
          <Link
            href="/quienes-somos"
            className="mt-4 inline-flex min-h-11 items-center rounded-brand bg-blanco px-5 font-medium text-azul hover:bg-marfil"
          >
            Ir al sitio de VERITUM
          </Link>
        </div>
      </div>
    </div>
  );
}
