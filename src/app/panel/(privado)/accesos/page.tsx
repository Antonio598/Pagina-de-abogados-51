import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Check, FolderOpen, KeyRound, ShieldOff, UserCheck } from "lucide-react";
import { formatDateTimeLong } from "@/lib/booking";
import { cambiarEstadoAcceso, darAcceso, listarAccesos } from "@/lib/accesos-portal";
import { dbReady } from "@/lib/db";
import { getSession } from "@/lib/panel-auth";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

// Accesos al portal del cliente.
//
// El portal ya no se abre con el folio de una cita: aquí se registra el
// teléfono y el RFC del cliente, y con esos dos datos entra en /portal a subir
// su documentación. Revocar corta el acceso al momento, incluso a una sesión
// ya abierta.

const campo =
  "min-h-10 w-full rounded-brand border border-gris bg-blanco px-3 text-[0.95rem] font-normal text-carbon focus:border-azul focus:outline-none";

const mensajes: Record<string, string> = {
  telefono: "El teléfono no es válido: escribe los 10 dígitos (puede llevar +52).",
  rfc: "El RFC no tiene un formato válido: 12 caracteres si es empresa, 13 si es persona física.",
  db: "No se pudo guardar. Revisa que la tabla portal_accesos exista (supabase/schema.sql).",
};

// Acciones de servidor: cada una vuelve a comprobar la sesión, porque una acción
// puede invocarse directamente sin pasar por la página.
async function alta(formData: FormData) {
  "use server";
  const sesion = await getSession();
  if (!sesion) throw new Error("Sesión no válida.");
  const r = await darAcceso({
    telefono: String(formData.get("telefono") ?? "").slice(0, 25),
    rfc: String(formData.get("rfc") ?? "").slice(0, 20),
    nombre: String(formData.get("nombre") ?? ""),
    notas: String(formData.get("notas") ?? ""),
    autor: sesion.usuario,
  });
  revalidatePath("/panel/accesos");
  redirect(r.ok ? "/panel/accesos?ok=1" : `/panel/accesos?e=${r.error}`);
}

async function cambiarEstado(formData: FormData) {
  "use server";
  if (!(await getSession())) throw new Error("Sesión no válida.");
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await cambiarEstadoAcceso(id, formData.get("activo") === "1");
  revalidatePath("/panel/accesos");
}

const telLegible = (t: string) => `${t.slice(0, 2)} ${t.slice(2, 6)} ${t.slice(6)}`;

export default async function AccesosPage({ searchParams }: PageProps<"/panel/accesos">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const ok = sp.ok === "1";
  const error = typeof sp.e === "string" ? mensajes[sp.e] : undefined;
  // Precarga desde la ficha de una cita ("Dar acceso al portal").
  const telPre = typeof sp.tel === "string" ? sp.tel.slice(0, 25) : "";
  const nombrePre = typeof sp.nombre === "string" ? sp.nombre.slice(0, 160) : "";

  if (!dbReady) {
    return (
      <p className="rounded-brand border border-gris bg-blanco p-6 text-carbon/85">
        Falta configurar la base de datos (<code className="text-azul">DATABASE_URL</code>) para gestionar los accesos.
      </p>
    );
  }

  let filas: Awaited<ReturnType<typeof listarAccesos>> = [];
  let tablaFalta = false;
  try {
    filas = await listarAccesos(q);
  } catch (err) {
    console.error("[panel/accesos]", err);
    tablaFalta = true;
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Portal del cliente</p>
          <h1 className="font-display type-h2 mt-1 text-azul">Accesos al portal</h1>
          <p className="mt-2 max-w-xl text-sm text-carbon/75">
            Registra el teléfono y el RFC del cliente: con esos dos datos entra en{" "}
            <Link href="/portal" target="_blank" className="link-text">
              /portal
            </Link>{" "}
            a subir su documentación. Lo que suba aparece en Archivos.
          </p>
        </div>
        <form className="flex gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Teléfono, RFC o nombre"
            aria-label="Buscar"
            className="min-h-10 w-56 rounded-brand border border-gris bg-blanco px-3 text-[0.9rem] text-carbon focus:border-azul focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-10 items-center rounded-brand border border-azul px-4 text-[0.9rem] font-medium text-azul hover:bg-azul/5"
          >
            Buscar
          </button>
        </form>
      </div>

      {tablaFalta && (
        <p role="alert" className="mt-6 rounded-brand border border-dorado bg-blanco p-4 text-[0.95rem] text-carbon/90">
          No se pudo leer la tabla de accesos. Ejecuta <code className="text-azul">supabase/schema.sql</code> en el SQL
          Editor de Supabase para crearla.
        </p>
      )}

      {/* Alta --------------------------------------------------------------- */}
      <section className="mt-6 rounded-brand border border-dorado bg-blanco p-5">
        <h2 className="font-display type-h3 flex items-center gap-2 text-azul">
          <KeyRound className="size-5 text-dorado-2" strokeWidth={1.75} aria-hidden />
          Dar acceso
        </h2>
        <p className="mt-1 text-sm text-carbon/75">
          Si el teléfono ya tenía acceso, se actualiza su RFC y se reactiva.
        </p>

        {ok && (
          <p role="status" className="mt-4 flex items-center gap-2 rounded-brand border border-azul bg-marfil p-3 text-[0.95rem] text-azul">
            <Check className="size-4 shrink-0" strokeWidth={2} aria-hidden />
            Acceso guardado. Dile al cliente que entre en /portal con su teléfono y su RFC.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-brand border border-[#b23b3b]/40 bg-[#fbf2f2] p-3 text-sm text-[#6d2323]">
            {error}
          </p>
        )}

        <form action={alta} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[0.9rem] font-medium text-azul">
            Teléfono
            <input name="telefono" type="tel" required maxLength={25} defaultValue={telPre} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5 text-[0.9rem] font-medium text-azul">
            RFC
            <input
              name="rfc"
              required
              maxLength={20}
              autoComplete="off"
              placeholder="XAXX010101000"
              className={cn(campo, "uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal")}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[0.9rem] font-medium text-azul">
            Nombre o razón social <span className="font-normal text-carbon/60">(opcional)</span>
            <input name="nombre" maxLength={160} defaultValue={nombrePre} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5 text-[0.9rem] font-medium text-azul">
            Notas internas <span className="font-normal text-carbon/60">(opcional)</span>
            <input name="notas" maxLength={500} className={campo} />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-brand bg-azul px-5 font-medium text-blanco hover:bg-azul-2"
            >
              <UserCheck className="size-4" strokeWidth={1.75} aria-hidden />
              Dar acceso al portal
            </button>
          </div>
        </form>
      </section>

      {/* Lista -------------------------------------------------------------- */}
      <h2 className="font-display type-h3 mt-10 text-azul">
        {filas.length} {filas.length === 1 ? "acceso" : "accesos"}
        {q && <span className="text-carbon/60"> · «{q}»</span>}
      </h2>

      {filas.length === 0 ? (
        <p className="mt-4 rounded-brand border border-gris bg-blanco p-6 text-carbon/80">
          {q ? "Nada coincide con la búsqueda." : "Todavía no has dado acceso a nadie."}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {filas.map((a) => (
            <article
              key={a.id}
              className={cn("rounded-brand border bg-blanco p-4", a.activo ? "border-gris" : "border-gris opacity-70")}
            >
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <p className="font-medium text-azul">{a.nombre ?? "Sin nombre"}</p>
                  <p className="text-sm text-carbon/80">
                    <span className="tabular-nums">{telLegible(a.telefono_normalizado)}</span> · RFC{" "}
                    <span className="tabular-nums">{a.rfc}</span>
                  </p>
                  <p className="mt-1 text-xs text-carbon/70">
                    Alta por {a.creado_por} el {formatDateTimeLong(a.created_at)}
                    {a.ultimo_acceso_at ? ` · último acceso ${formatDateTimeLong(a.ultimo_acceso_at)}` : " · aún no entra"}
                  </p>
                  {a.notas && <p className="mt-1 text-sm text-carbon/80">{a.notas}</p>}
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-xs uppercase tracking-wider",
                    a.activo ? "bg-azul text-blanco" : "bg-marfil text-carbon/75",
                  )}
                >
                  {a.activo ? "Activo" : "Revocado"}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link
                  href={`/panel/archivos?q=${a.telefono_normalizado}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-brand border border-gris px-3 text-sm text-azul hover:border-azul/40"
                >
                  <FolderOpen className="size-4" strokeWidth={1.75} aria-hidden />
                  {a.documentos} {a.documentos === 1 ? "documento" : "documentos"}
                </Link>
                <form action={cambiarEstado}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="activo" value={a.activo ? "0" : "1"} />
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center gap-2 rounded-brand border border-gris px-3 text-sm text-azul hover:border-azul/40"
                  >
                    {a.activo ? (
                      <>
                        <ShieldOff className="size-4" strokeWidth={1.75} aria-hidden />
                        Revocar acceso
                      </>
                    ) : (
                      <>
                        <UserCheck className="size-4" strokeWidth={1.75} aria-hidden />
                        Reactivar
                      </>
                    )}
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-8 text-xs text-carbon/70">
        El RFC se comprueba solo en su forma (12 o 13 caracteres); no se consulta al SAT.
      </p>
    </>
  );
}
