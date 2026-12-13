// Medición (Bloque 7). Todos los eventos se envían a window.dataLayer para que
// Google Tag Manager los enrute a GA4 y Meta. Nunca se incluyen datos personales:
// ni nombres, ni correos, ni teléfonos, ni descripciones del caso.

export type AnalyticsEvent =
  | "page_view"
  | "servicio_visto"
  | "cta_agenda"
  | "agenda_iniciada"
  | "pago_iniciado"
  | "agenda_confirmada"
  | "formulario_enviado"
  | "whatsapp_click"
  | "telefono_click"
  | "correo_click"
  | "guia_descargada"
  | "scroll_relevante"
  | "landing_video_play"
  | "salida_mostrada"
  | "agente_ia_click";

export type EventPayload = {
  page?: string;
  section?: string;
  service?: string;
  element_id?: string;
  result?: "iniciado" | "completado" | "error";
  modality?: string;
  percent?: 50 | 90;
  resource?: string;
};

type DataLayerEntry = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: DataLayerEntry[];
    gtag?: (...args: unknown[]) => void;
  }
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const UTM_STORAGE = "veritum_utm";
const sentOnce = new Set<string>();

/** Conserva los parámetros UTM desde la llegada hasta la conversión. */
export const captureUtm = () => {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) found[k] = v;
    }
    if (Object.keys(found).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE, JSON.stringify(found));
    }
  } catch {
    // sessionStorage no disponible: se ignora.
  }
};

const readUtm = (): Record<string, string> => {
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
};

const deviceInfo = () => {
  if (typeof window === "undefined") return {};
  const w = window.innerWidth;
  return {
    device: w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop",
    resolution: `${window.screen.width}x${window.screen.height}`,
  };
};

// Conversión "Reservar cita" de Google Ads.
const ADS_CONVERSION_RESERVA = "AW-18539493025/moBaCJ_7scsdEKHtqIhF";

/**
 * Registra en Google Ads la conversión de cita agendada.
 *
 * window.gtag solo existe si la persona aceptó cookies de publicidad (lo define
 * ConsentTags): sin ese consentimiento no se envía nada. Como ese script corre
 * afterInteractive, puede no estar listo cuando la página de confirmación
 * monta; se reintenta unos segundos antes de rendirse.
 *
 * `transactionId` (folio o sesión de pago) hace que Google Ads no cuente dos
 * veces la misma cita si la persona recarga la confirmación.
 */
export const conversionReserva = (transactionId?: string) => {
  if (typeof window === "undefined") return;
  const clave = `ads_reserva:${transactionId ?? "sin_id"}`;
  if (sentOnce.has(clave)) return;
  sentOnce.add(clave);

  let intentos = 0;
  const enviar = () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: ADS_CONVERSION_RESERVA,
        ...(transactionId ? { transaction_id: transactionId } : {}),
      });
      return;
    }
    if (++intentos < 20) window.setTimeout(enviar, 500);
  };
  enviar();
};

export const track = (event: AnalyticsEvent, payload: EventPayload = {}, opts?: { once?: string }) => {
  if (typeof window === "undefined") return;
  if (opts?.once) {
    if (sentOnce.has(opts.once)) return;
    sentOnce.add(opts.once);
  }
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({
    event,
    page: payload.page ?? window.location.pathname,
    ...payload,
    ...deviceInfo(),
    ...readUtm(),
    timestamp: new Date().toISOString(),
  });
};
