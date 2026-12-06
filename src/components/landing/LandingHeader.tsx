import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { TrackedLink } from "@/components/ui/TrackedLink";

// Encabezado de la landing con aspecto de sitio web: logotipo que lleva al
// inicio, navegación por secciones, enlace al sitio y el botón de agendar
// siempre a la vista. En móvil se queda el logotipo y el botón: el menú no
// cabe y el botón es lo único que importa.

const secciones = [
  { href: "/consulta#como-funciona", label: "Cómo funciona" },
  { href: "/consulta#situaciones", label: "Tu situación" },
  { href: "/consulta#nosotros", label: "Quiénes somos" },
  { href: "/consulta#preguntas", label: "Preguntas" },
];

export const LandingHeader = () => (
  <header className="sticky top-0 z-40 border-b border-gris/80 bg-marfil/95 backdrop-blur supports-[backdrop-filter]:bg-marfil/85">
    <div className="container-editorial flex h-14 items-center justify-between gap-4 md:h-[68px]">
      <Link href="/" title="Ir al sitio de VERITUM" className="shrink-0 rounded-brand">
        <span className="md:hidden">
          <Logo size="sm" asLink={false} priority />
        </span>
        <span className="hidden md:inline">
          <Logo size="md" asLink={false} priority />
        </span>
      </Link>

      <nav aria-label="Secciones" className="hidden lg:block">
        <ul className="flex items-center gap-7 text-[0.95rem] text-azul">
          {secciones.map((s) => (
            <li key={s.href}>
              <a href={s.href} className="underline-grow py-2">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/" className="underline-grow inline-flex items-center gap-1 py-2 text-dorado-2">
              Conócenos
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </li>
        </ul>
      </nav>

      <TrackedLink
        href="/consulta#agendar"
        size="sm"
        event="cta_agenda"
        payload={{ section: "encabezado", element_id: "header_cta" }}
        className="cta-destello shrink-0 whitespace-nowrap"
      >
        <span className="sm:hidden">Llamada gratis</span>
        <span className="hidden sm:inline">Agendar llamada gratis</span>
      </TrackedLink>
    </div>
  </header>
);
