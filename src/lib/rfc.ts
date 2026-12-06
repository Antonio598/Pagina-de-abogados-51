// RFC (Registro Federal de Contribuyentes).
//
// Persona moral: 12 caracteres (3 letras + fecha AAMMDD + 3 de homoclave).
// Persona física: 13 caracteres (4 letras + fecha AAMMDD + 3 de homoclave).
// Se aceptan Ñ y & en la parte de letras, como los emite el SAT.
// Esta comprobación es de FORMA; no confirma que el RFC exista ante el SAT.

export const RFC_RE = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/;

/** Mayúsculas, sin espacios, guiones ni puntos. */
export const normalizarRfc = (valor: string): string =>
  (valor ?? "").toUpperCase().replace(/[\s.\-]/g, "").trim();

/** El RFC normalizado si tiene forma válida; si no, null. */
export const rfcValido = (valor: string): string | null => {
  const r = normalizarRfc(valor);
  return RFC_RE.test(r) ? r : null;
};

/** Para mostrarlo sin exponerlo entero: XAXX******XX0. */
export const rfcOculto = (rfc: string) => (rfc.length < 8 ? rfc : `${rfc.slice(0, 4)}${"•".repeat(rfc.length - 7)}${rfc.slice(-3)}`);
