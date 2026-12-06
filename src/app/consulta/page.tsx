import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  Gavel,
  MapPin,
  ShieldCheck,
  Video,
  X,
} from "lucide-react";
import { landing } from "@content/landing";
import { llamadaGratuita, situaciones } from "@content/productos";
import { env } from "@/lib/env";
import { addDaysISO, getAvailability, todayISO } from "@/lib/booking";
import { dbReady } from "@/lib/db";
import { productosVista } from "@/lib/productos-vista";
import { pad2 } from "@/lib/utils";
import { Accordion } from "@/components/ui/Accordion";
import { FotoDespacho } from "@/components/ui/FotoDespacho";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { BookingForm } from "@/components/forms/BookingForm";
import { VideoBlock } from "@/components/landing/VideoBlock";
import { AgenteIaLink } from "@/components/landing/AgenteIaLink";
import { ReadingProgress, SpotlightCard, TrazoIcono, WordReveal } from "@/components/landing/Efectos";
import { CalculadoraRiesgo } from "@/components/landing/CalculadoraRiesgo";
import { ExitIntent } from "@/components/landing/ExitIntent";
import { RevelarSecciones } from "@/components/landing/RevelarSecciones";
import { MagneticLink } from "@/components/landing/Magnetico";
import { BarraFija } from "@/components/landing/BarraFija";

export const metadata: Metadata = {
  title: "Primera llamada gratuita · Defensa laboral para patrones · VERITUM",
  description: landing.hero.text,
  robots: { index: false, follow: false },
};

// El próximo horario sale de la agenda real en cada visita: sin esto la página
// se prerenderizaría y el dato quedaría congelado en el momento del build.
export const dynamic = "force-dynamic";

const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;

const iconosConfianza = [MapPin, ShieldCheck, Video, CalendarCheck];

/** "Hoy, 13:00 h" / "Mañana, 10:00 h" / "jueves 10 de diciembre, 10:00 h". */
const proximoTexto = (fecha: string, hora: string) => {
  const hoy = todayISO();
  if (fecha === hoy) return `Hoy, ${hora} h`;
  if (fecha === addDaysISO(hoy, 1)) return `Mañana, ${hora} h`;
  const dia = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(
    new Date(`${fecha}T12:00:00`),
  );
  return `${dia}, ${hora} h`;
};

/** Botón principal + respaldo. Se repite tras cada bloque de argumentos, siempre igual. */
const CtaBloque = ({ id, texto, className }: { id: string; texto: string; className?: string }) => (
  <div className={className ?? "mt-8"}>
    <MagneticLink
      href="#agendar"
      size="lg"
      arrow
      className="w-full sm:w-auto"
      event="cta_agenda"
      payload={{ section: "landing", element_id: id }}
    >
      {texto}
    </MagneticLink>
    <ul className="mt-4 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:gap-x-5">
      {landing.respaldo.map((x) => (
        <li key={x} className="flex gap-2 text-[0.85rem] text-carbon/80">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-dorado-2" strokeWidth={1.75} aria-hidden />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  </div>
);

const Encabezado = ({ eyebrow, titulo, claro }: { eyebrow: string; titulo: string; claro?: boolean }) => (
  <>
    <p className={claro ? "eyebrow !text-dorado" : "eyebrow"} data-reveal="">
      {eyebrow}
    </p>
    <h2
      className={`font-display type-h2 mt-2 text-balance lg:text-[2.6rem] lg:leading-[1.1] ${claro ? "" : "text-azul"}`}
      data-reveal=""
    >
      {titulo}
    </h2>
  </>
);

// Landing de campaña. Defensa laboral patronal con primera llamada gratuita.
// Móvil: una columna, botón siempre a un pulgar. Escritorio: rejillas del
// sitio (container-editorial) para que se lea como una web, no como un folleto.
export default async function LandingPage({ searchParams }: PageProps<"/consulta">) {
  const sp = await searchParams;
  const situacionParam = typeof sp.situacion === "string" ? sp.situacion : undefined;
  const situacionInicial = situaciones.find((s) => s.id === situacionParam)?.id;

  // Próximo horario REAL de la llamada gratuita. Sin base de datos no se
  // inventa ninguno: el bloque simplemente no aparece.
  const agenda = dbReady
    ? await getAvailability(todayISO(), 14, llamadaGratuita.leadMinutos).catch(() => [])
    : [];
  const primerDia = agenda.find((x) => x.slots.length > 0);
  const proximo = primerDia ? proximoTexto(primerDia.date, primerDia.slots[0].label) : null;

  const productos = productosVista();

  return (
    <>
      <ReadingProgress />
      {/* Activa los [data-reveal] / [data-stagger] del marcado de esta página. */}
      <RevelarSecciones />
      <ExitIntent agenteUrl={env.agenteIaUrl} />

      {/* Hero ---------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="orbe orbe-azul left-[-18%] top-[-10%] size-[22rem] lg:size-[34rem]" />
          <span className="orbe orbe-dorado right-[-12%] top-[10%] size-[18rem] lg:size-[28rem]" />
          <div className="absolute inset-0 bg-grid-marfil opacity-50 [mask-image:radial-gradient(70%_60%_at_30%_20%,black,transparent)]" />
        </div>

        <div className="container-editorial relative grid gap-10 pb-12 pt-8 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pb-24 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow anim-fade flex items-center gap-2" style={d(0)}>
              <span className="h-px w-6 bg-dorado" aria-hidden />
              {landing.hero.eyebrow}
            </p>

            <WordReveal
              texto={landing.hero.title}
              as="h1"
              brillo="azul"
              className="font-display type-h1 mt-3 text-balance text-azul lg:text-[3.6rem] lg:leading-[1.04]"
            />

            <p className="anim-rise-lcp mt-5 max-w-[38rem] text-[1.0625rem] leading-relaxed text-carbon/90 lg:text-[1.2rem]" style={d(140)}>
              {landing.hero.text}
            </p>

            <div className="anim-rise mt-7 flex flex-col gap-3 sm:flex-row sm:items-center" style={d(200)}>
              <MagneticLink
                href="#agendar"
                size="lg"
                arrow
                className="w-full sm:w-auto"
                event="cta_agenda"
                payload={{ section: "hero", element_id: "hero_cta" }}
              >
                {landing.hero.cta}
              </MagneticLink>
              {env.agenteIaUrl && (
                <AgenteIaLink href={env.agenteIaUrl} className="w-full sm:w-auto">
                  {landing.agente.cta}
                </AgenteIaLink>
              )}
            </div>

            {proximo && (
              <p className="anim-fade mt-5 flex items-center gap-2 text-[0.95rem] text-carbon/85" style={d(260)}>
                <span className="punto-vivo" aria-hidden />
                <span>
                  {landing.hero.tarjeta.proximo}: <strong className="text-azul">{proximo}</strong>
                </span>
              </p>
            )}

            <ul className="mt-6 space-y-2.5" data-stagger="">
              {landing.hero.puntos.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[0.98rem] text-carbon/90" data-reveal="">
                  <TrazoIcono className="mt-0.5 shrink-0 text-dorado-2">
                    <Check className="size-[18px]" strokeWidth={2} aria-hidden />
                  </TrazoIcono>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* La foto real del despacho, enmarcada como en el inicio del sitio. */}
          <aside className="anim-rise relative lg:col-span-5" style={d(220)}>
            <div className="absolute -inset-3 rounded-[10px] border border-dorado/30 lg:-inset-5" aria-hidden />
            <div className="relative">
              <FotoDespacho
                pie={null}
                priority
                anchoEscritorio="520px"
                aspecto="aspect-[4/3] lg:aspect-[5/4]"
                encuadre="object-center"
                className="shadow-card-hover"
              />
              <div className="absolute -bottom-6 left-4 right-4 rounded-brand border border-dorado bg-blanco p-4 shadow-card-hover sm:left-auto sm:right-6 sm:w-64">
                <p className="eyebrow">{landing.hero.tarjeta.eyebrow}</p>
                <p className="font-display mt-1 text-[1.6rem] leading-none text-azul">{landing.hero.tarjeta.titulo}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-carbon/80">
                  <Clock className="size-3.5 text-dorado-2" aria-hidden />
                  {landing.hero.tarjeta.detalle}
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Franja de confianza */}
        <div className="relative border-y border-gris bg-blanco">
          <ul className="container-editorial grid grid-cols-2 gap-x-4 gap-y-5 py-6 lg:grid-cols-4 lg:py-7">
            {landing.confianza.map((c, i) => {
              const Icono = iconosConfianza[i];
              return (
                <li key={c.titulo} className="flex items-start gap-3">
                  <Icono className="mt-0.5 size-5 shrink-0 text-dorado-2" strokeWidth={1.75} aria-hidden />
                  <span>
                    <span className="block text-[0.95rem] font-medium leading-snug text-azul">{c.titulo}</span>
                    <span className="block text-[0.85rem] text-carbon/75">{c.texto}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Diálogo interno ---------------------------------------------- */}
      <section className="container-editorial py-14 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Encabezado eyebrow={landing.pensamientos.eyebrow} titulo={landing.pensamientos.title} />
            <p className="mt-5 text-[1.0625rem] text-carbon/90" data-reveal="">
              {landing.pensamientos.cierre}
            </p>
          </div>
          <ul className="space-y-3 lg:col-span-7" data-stagger="">
            {landing.pensamientos.items.map((x) => (
              <li
                key={x}
                className="font-display rounded-brand border-l-2 border-dorado bg-blanco px-5 py-4 text-[1.08rem] leading-snug text-azul shadow-card lg:text-[1.25rem]"
                data-reveal=""
              >
                {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Las tres situaciones ------------------------------------------- */}
      <section id="situaciones" className="scroll-mt-20 bg-blanco" aria-labelledby="situaciones-titulo">
        <div className="container-editorial py-14 lg:py-24">
          <div className="max-w-3xl">
            <p className="eyebrow" data-reveal="">
              {landing.situaciones.eyebrow}
            </p>
            <h2 id="situaciones-titulo" className="font-display type-h2 mt-2 text-balance text-azul lg:text-[2.6rem] lg:leading-[1.1]" data-reveal="">
              {landing.situaciones.title}
            </h2>
            <p className="mt-3 text-carbon/85" data-reveal="">
              {landing.situaciones.text}
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-6" data-stagger="">
            {situaciones.map((s, i) => (
              <div key={s.id} className="flex" data-reveal="">
                <SpotlightCard className="flex w-full flex-col rounded-brand border border-gris bg-marfil p-6">
                  <span className="font-display text-[2rem] leading-none text-dorado/70 tabular-nums">{pad2(i + 1)}</span>
                  <h3 className="font-display mt-3 text-[1.2rem] leading-snug text-azul">{s.titulo}</h3>
                  <p className="mt-3 text-[0.98rem] text-carbon/85">{s.texto}</p>
                  <ul className="mt-4 flex-1 space-y-2">
                    {s.queHacemos.map((q) => (
                      <li key={q} className="flex gap-2.5 text-[0.92rem] text-carbon/80">
                        <Check className="mt-0.5 size-4 shrink-0 text-dorado-2" strokeWidth={2} aria-hidden />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                  <TrackedLink
                    href={`/consulta?situacion=${s.id}#agendar`}
                    variant="secondary"
                    size="sm"
                    arrow
                    className="mt-6 w-full"
                    event="cta_agenda"
                    payload={{ section: "situaciones", element_id: s.id }}
                  >
                    {landing.situaciones.cta}
                  </TrackedLink>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Errores + calculadora ------------------------------------------ */}
      <section className="container-editorial py-14 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Encabezado eyebrow={landing.errores.eyebrow} titulo={landing.errores.title} />
            <ol className="mt-8 space-y-6" data-stagger="">
              {landing.errores.items.map((e) => (
                <li key={e.titulo} className="flex gap-3" data-reveal="">
                  <X className="mt-1 size-5 shrink-0 text-dorado-2" strokeWidth={2.25} aria-hidden />
                  <span>
                    <span className="block font-medium text-azul lg:text-[1.08rem]">{e.titulo}</span>
                    <span className="mt-1 block text-[0.98rem] text-carbon/85">{e.texto}</span>
                    <span className="mt-1 block text-xs text-carbon/70">{e.ley}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs text-carbon/70">{landing.errores.nota}</p>
          </div>

          <div id="calculadora" className="scroll-mt-24 lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow" data-reveal="">
                {landing.calculadora.eyebrow}
              </p>
              <h2 className="font-display type-h2 mt-2 text-balance text-azul" data-reveal="">
                {landing.calculadora.title}
              </h2>
              <p className="mt-3 text-carbon/85" data-reveal="">
                {landing.calculadora.text}
              </p>
              <div className="mt-6" data-reveal="">
                <CalculadoraRiesgo />
              </div>
              <CtaBloque id="calculadora_cta" texto={landing.calculadora.cta} />
            </div>
          </div>
        </div>
      </section>

      {/* Cómo es la llamada gratuita ----------------------------------- */}
      <section id="como-funciona" className="scroll-mt-20 bg-blanco">
        <div className="container-editorial py-14 lg:py-24">
          <div className="max-w-3xl">
            <Encabezado eyebrow={landing.llamada.eyebrow} titulo={landing.llamada.title} />
            <p className="mt-4 text-[1.0625rem] text-carbon/90" data-reveal="">
              {landing.llamada.text}
            </p>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3" data-stagger="">
            {landing.llamada.pasos.map((p, i) => (
              <li key={p.titulo} className="relative rounded-brand border border-gris bg-marfil p-6" data-reveal="">
                <span className="font-display text-[2rem] leading-none text-dorado/70 tabular-nums">{pad2(i + 1)}</span>
                <p className="font-display mt-3 text-[1.15rem] text-azul">{p.titulo}</p>
                <p className="mt-1.5 text-[0.95rem] text-carbon/85">{p.texto}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid gap-4 md:grid-cols-2" data-stagger="">
            <div className="rounded-brand border border-dorado bg-blanco p-6" data-reveal="">
              <p className="font-display text-[1.15rem] text-azul">{landing.llamada.es.titulo}</p>
              <ul className="mt-4 space-y-2.5">
                {landing.llamada.es.items.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[0.95rem] text-carbon/90">
                    <Check className="mt-0.5 size-4 shrink-0 text-dorado-2" strokeWidth={2} aria-hidden />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-brand border border-gris bg-blanco p-6" data-reveal="">
              <p className="font-display text-[1.15rem] text-carbon/80">{landing.llamada.noEs.titulo}</p>
              <ul className="mt-4 space-y-2.5">
                {landing.llamada.noEs.items.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[0.95rem] text-carbon/80">
                    <X className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <CtaBloque id="llamada_cta" texto={landing.hero.cta} className="mt-10" />
        </div>
      </section>

      {/* Solo defensa patronal ------------------------------------------ */}
      <section className="relative overflow-hidden bg-azul text-blanco">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-azul opacity-30" />
        <div className="container-editorial relative grid gap-10 py-14 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="lg:col-span-6">
            <Encabezado eyebrow={landing.soloPatronal.eyebrow} titulo={landing.soloPatronal.title} claro />
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-blanco/90" data-reveal="">
              {landing.soloPatronal.text}
            </p>
            <p className="mt-6 flex gap-3 border-l-2 border-dorado pl-4 text-[0.95rem] text-blanco/80" data-reveal="">
              <X className="mt-0.5 size-4 shrink-0 text-dorado" strokeWidth={2} aria-hidden />
              <span>{landing.soloPatronal.noHacemos}</span>
            </p>
          </div>
          <ul className="space-y-4 self-center lg:col-span-6" data-stagger="">
            {landing.soloPatronal.puntos.map((p) => (
              <li key={p} className="flex gap-3 rounded-brand border border-blanco/15 bg-blanco/5 p-5 text-[1rem] text-blanco/90" data-reveal="">
                <Gavel className="mt-0.5 size-5 shrink-0 text-dorado" strokeWidth={1.75} aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Video (solo si hay archivo configurado) ------------------------ */}
      {env.landingVideo && (
        <section className="container-editorial py-14 lg:py-20">
          <Encabezado eyebrow={landing.video.eyebrow} titulo={landing.video.title} />
          <div className="mt-6 max-w-4xl" data-reveal="">
            <VideoBlock src={env.landingVideo} poster={env.landingVideoPoster} />
          </div>
        </section>
      )}

      {/* Agenda integrada ----------------------------------------------- */}
      <section id="agendar" className="scroll-mt-16 bg-blanco" aria-labelledby="agendar-titulo">
        <div className="container-editorial grid gap-10 py-14 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="min-w-0 lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow">{landing.agenda.eyebrow}</p>
              <h2 id="agendar-titulo" className="font-display type-h2 mt-2 text-balance text-azul lg:text-[2.6rem] lg:leading-[1.1]">
                {landing.agenda.title}
              </h2>
              <p className="mt-4 text-[1.0625rem] text-carbon/90">{landing.agenda.text}</p>
              <ul className="mt-6 space-y-3">
                {landing.agenda.recibes.map((x) => (
                  <li key={x} className="flex gap-3 text-[0.98rem] text-carbon/90">
                    <Check className="mt-0.5 size-[18px] shrink-0 text-dorado-2" strokeWidth={2} aria-hidden />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 rounded-brand border-l-2 border-dorado bg-marfil p-4 text-[0.88rem] text-carbon/80">
                {landing.agenda.aviso}
              </p>
            </div>
          </div>

          {/* min-w-0: sin esto, la fila de días (que se desplaza en horizontal)
              ensancha la columna de la rejilla y empuja el formulario fuera de
              la pantalla en móvil. */}
          <div className="min-w-0 rounded-brand border border-gris bg-marfil p-5 shadow-card sm:p-7 lg:col-span-7">
            <BookingForm
              origen="landing"
              productos={productos}
              productoInicial={llamadaGratuita.id}
              mostrarSelector
              situacionInicial={situacionInicial}
            />
          </div>
        </div>
      </section>

      {/* Quiénes somos -------------------------------------------------- */}
      <section id="nosotros" className="scroll-mt-20 container-editorial py-14 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="relative lg:col-span-6" data-reveal="">
            <div className="absolute -inset-3 rounded-[10px] border border-dorado/30 lg:-inset-4" aria-hidden />
            <FotoDespacho
              foto="consulta"
              pie="En el despacho, en Ciudad Satélite, Naucalpan."
              anchoEscritorio="600px"
              className="relative"
            />
          </div>
          <div className="lg:col-span-6">
            <Encabezado eyebrow={landing.nosotros.eyebrow} titulo={landing.nosotros.title} />
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-carbon/90" data-reveal="">
              {landing.nosotros.text}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2" data-stagger="">
              {landing.nosotros.puntos.map((p) => (
                <li key={p} className="flex gap-2.5 text-[0.95rem] text-carbon/90" data-reveal="">
                  <Check className="mt-0.5 size-4 shrink-0 text-dorado-2" strokeWidth={2} aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-brand border border-dorado bg-blanco p-6" data-reveal="">
              <p className="font-display text-[1.25rem] text-azul">{landing.nosotros.masTitulo}</p>
              <p className="mt-2 text-[0.95rem] text-carbon/85">{landing.nosotros.masTexto}</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-brand bg-azul px-6 font-medium text-blanco transition-colors hover:bg-azul-2"
                >
                  {landing.nosotros.masCta}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  href="/quienes-somos"
                  className="inline-flex min-h-12 items-center justify-center rounded-brand border border-azul px-6 font-medium text-azul transition-colors hover:bg-azul/5"
                >
                  {landing.nosotros.quienesCta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Objeciones + preguntas ----------------------------------------- */}
      <section id="preguntas" className="scroll-mt-20 bg-blanco">
        <div className="container-editorial grid gap-12 py-14 lg:grid-cols-2 lg:gap-14 lg:py-24">
          <div>
            <Encabezado eyebrow={landing.objeciones.eyebrow} titulo={landing.objeciones.title} />
            <div className="mt-6 space-y-4" data-stagger="">
              {landing.objeciones.items.map((o) => (
                <div key={o.objecion} className="rounded-brand border border-gris bg-marfil p-5" data-reveal="">
                  <p className="font-medium text-azul">{o.objecion}</p>
                  <p className="mt-1.5 text-[0.95rem] text-carbon/85">{o.respuesta}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Encabezado eyebrow={landing.faq.eyebrow} titulo={landing.faq.title} />
            <div className="mt-6" data-reveal="">
              <Accordion items={landing.faq.extra.map((f) => ({ id: f.id, q: f.q, a: f.a }))} />
            </div>
            {env.agenteIaUrl && (
              <div className="mt-8 rounded-brand border border-gris bg-marfil p-5" data-reveal="">
                <p className="font-display text-[1.1rem] text-azul">{landing.agente.title}</p>
                <p className="mt-2 text-[0.95rem] text-carbon/85">{landing.agente.text}</p>
                <AgenteIaLink href={env.agenteIaUrl} className="mt-4 w-full sm:w-auto">
                  {landing.agente.cta}
                </AgenteIaLink>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cierre -------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-azul text-blanco">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-azul opacity-30" />
        <div className="container-editorial relative py-16 text-center lg:py-24">
          <WordReveal
            texto={landing.cierre.title}
            as="h2"
            brillo="claro"
            className="font-display type-h2 text-balance lg:text-[3rem]"
          />
          <p className="mx-auto mt-4 max-w-xl text-blanco/85 lg:text-[1.15rem]">{landing.cierre.text}</p>
          {proximo && (
            <p className="mt-4 text-sm text-blanco/75">
              {landing.hero.tarjeta.proximo}: {proximo}
            </p>
          )}
          <MagneticLink
            href="#agendar"
            variant="inverse"
            size="lg"
            arrow
            className="mt-7 w-full sm:w-auto"
            event="cta_agenda"
            payload={{ section: "cierre", element_id: "cierre_cta" }}
          >
            {landing.cierre.cta}
          </MagneticLink>
        </div>
      </section>

      {/* Barra fija: solo en móvil; en escritorio el encabezado ya lleva el botón. */}
      <div className="lg:hidden">
        <BarraFija>
          <TrackedLink
            href="#agendar"
            size="sm"
            event="cta_agenda"
            payload={{ section: "landing_barra" }}
            className="h-11 flex-1"
          >
            {landing.barra.cta}
            <span className="ml-1 whitespace-nowrap opacity-90">· 30 min</span>
            <ArrowRight className="size-4" aria-hidden />
          </TrackedLink>
          <AgenteIaLink href={env.agenteIaUrl} compact className="h-11">
            {landing.barra.asistente}
          </AgenteIaLink>
        </BarraFija>
      </div>
    </>
  );
}
