"use client";

// Estimación de lo que puede costar un despido que se declare injustificado.
//
// Aritmética del artículo 48 de la LFT (DOF 14-05-2026), sin nada añadido:
//   · 3 meses de salario de indemnización
//   · salarios vencidos desde el despido, con tope de 12 meses
//   · después del mes 12, intereses del 2 % mensual sobre 15 meses de salario
// El interés se muestra simple (la ley lo capitaliza al momento del pago).
// Nada de lo que se escribe aquí sale del navegador.

import { useState } from "react";
import { landing } from "@content/landing";

const pesos = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);

const estimar = (salario: number, meses: number) => {
  const indemnizacion = salario * 3;
  const vencidos = salario * Math.min(meses, 12);
  const intereses = salario * 15 * 0.02 * Math.max(0, meses - 12);
  return { indemnizacion, vencidos, intereses, total: indemnizacion + vencidos + intereses };
};

export const CalculadoraRiesgo = () => {
  const c = landing.calculadora;
  const [salario, setSalario] = useState(15000);
  const [meses, setMeses] = useState(8);
  const r = estimar(salario, meses);
  const crece = meses < 12 ? salario : salario * 15 * 0.02;

  const filas = [
    { label: c.indemnizacion, valor: r.indemnizacion },
    { label: c.vencidos, valor: r.vencidos },
    ...(r.intereses > 0 ? [{ label: c.intereses, valor: r.intereses }] : []),
  ];

  return (
    <div className="rounded-brand border border-gris bg-blanco p-5 shadow-card">
      <label htmlFor="calc-salario" className="flex items-baseline justify-between gap-4 text-[0.95rem] text-carbon/85">
        {c.salario}
        <strong className="font-display text-[1.2rem] tabular-nums text-azul">{pesos(salario)}</strong>
      </label>
      <input
        id="calc-salario"
        type="range"
        min={8000}
        max={80000}
        step={500}
        value={salario}
        aria-valuetext={pesos(salario)}
        onChange={(e) => setSalario(Number(e.target.value))}
        className="mt-1 h-11 w-full accent-azul"
      />

      <label htmlFor="calc-meses" className="mt-3 flex items-baseline justify-between gap-4 text-[0.95rem] text-carbon/85">
        {c.meses}
        <strong className="font-display text-[1.2rem] tabular-nums text-azul">{meses}</strong>
      </label>
      <input
        id="calc-meses"
        type="range"
        min={0}
        max={24}
        value={meses}
        aria-valuetext={`${meses} meses`}
        onChange={(e) => setMeses(Number(e.target.value))}
        className="mt-1 h-11 w-full accent-azul"
      />

      <div className="mt-4 rounded-brand bg-azul p-5 text-blanco">
        <p className="text-sm text-blanco/80">{c.resultado}</p>
        <output
          htmlFor="calc-salario calc-meses"
          className="font-display mt-1 block text-[2.5rem] leading-none tabular-nums text-dorado"
        >
          {pesos(r.total)}
        </output>
        <p className="mt-3 text-[0.95rem]">{c.crece(pesos(crece))}</p>
      </div>

      <dl className="mt-4 space-y-1.5 text-[0.92rem] text-carbon/85">
        {filas.map((f) => (
          <div key={f.label} className="flex justify-between gap-4">
            <dt>{f.label}</dt>
            <dd className="shrink-0 tabular-nums">{pesos(f.valor)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-carbon/75">{c.nota}</p>
    </div>
  );
};
