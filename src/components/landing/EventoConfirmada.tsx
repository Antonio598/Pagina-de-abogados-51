"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Registra la conversión al llegar a la confirmación de la llamada gratuita. */
export const EventoConfirmada = () => {
  useEffect(() => {
    track("agenda_confirmada", { section: "landing", result: "completado" }, { once: "llamada_confirmada" });
  }, []);
  return null;
};
