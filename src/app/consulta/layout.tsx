import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { ConsentTags } from "@/components/layout/ConsentTags";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingTracker } from "@/components/landing/LandingTracker";

// Landing de campaña: plantilla propia, pero con encabezado y pie de sitio web
// completo, para que quien llega desde un anuncio vea un despacho con página,
// secciones y enlaces, no un folleto suelto. No se indexa.
//
// La promoción con reloj (PromoBar) se retiró de aquí junto con el cobro en
// línea: sigue en src/components/landing/PromoBar.tsx por si vuelve.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function ConsultaLayout({ children }: LayoutProps<"/consulta">) {
  return (
    <div className="flex min-h-dvh flex-col bg-marfil">
      <LandingTracker />
      {/* El tráfico de anuncios entra por aquí: la etiqueta de Google Ads tiene
          que cargarse en esta plantilla, no solo en la del sitio. */}
      <ConsentTags />

      <LandingHeader />

      <main id="contenido" className="relative flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}
