"use client";

import { useEffect } from "react";
import { conversionReserva, track } from "@/lib/analytics";

/** Registra la conversión al llegar a la confirmación de la llamada gratuita. */
export const EventoConfirmada = ({ folio }: { folio?: string }) => {
  useEffect(() => {
    track("agenda_confirmada", { section: "landing", result: "completado" }, { once: "llamada_confirmada" });
    conversionReserva(folio);
  }, [folio]);
  return null;
};
