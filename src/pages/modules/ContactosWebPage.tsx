import { useEffect, useState, type FormEvent } from "react";
import Header from "../../components/layout/Header";
import API_ENDPOINTS from "../../config/api";
import type { Lead, LeadsPagina } from "../../types/lead";
import { authHeaders } from "../../auth/session";
import { describeApiError } from "../../components/shared/apiError";

// Contactos por pagina (la API admite hasta 200).
const LEADS_POR_PAGINA = 50;

const formatearFecha = (valor: string): string => {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
};

const nombreCompleto = (lead: Lead): string => `${lead.nombre} ${lead.apellidos}`.trim();

// Campos que se muestran en el detalle, en este orden.
const CAMPOS_DETALLE: { label: string; valor: (lead: Lead) => string }[] = [
  { label: "Fecha", valor: (lead) => formatearFecha(lead.fecha_envio) },
  { label: "Nombre", valor: nombreCompleto },
  { label: "Email", valor: (lead) => lead.email },
  { label: "Teléfono", valor: (lead) => lead.telefono ?? "" },
  { label: "Empresa", valor: (lead) => lead.empresa ?? "" },
  { label: "Cargo", valor: (lead) => lead.cargo ?? "" },
  { label: "País", valor: (lead) => lead.pais ?? "" },
  { label: "Nº de empleados", valor: (lead) => lead.n_empleados ?? "" },
  { label: "Página de origen", valor: (lead) => lead.origen_ruta },
  { label: "Interés", valor: (lead) => lead.interes ?? "" },
  { label: "Tipo de interés", valor: (lead) => lead.interes_tipo ?? "" },
  { label: "Sector de interés", valor: (lead) => lead.interes_sector ?? "" },
  { label: "Acepta comunicaciones comerciales", valor: (lead) => (lead.acepta_marketing ? "Sí" : "No") },
  { label: "Acepta ser contactado", valor: (lead) => (lead.acepta_contacto ? "Sí" : "No") },
  { label: "Consulta", valor: (lead) => lead.consulta ?? "" },
];

// Resultado de la ultima peticion, con la clave (pagina y filtro) a la que responde.
interface ResultadoListado {
  clave: string;
  pagina: LeadsPagina | null;
  errorMsg: string | null;
}

export default function ContactosWebPage() {
  const [page, setPage] = useState(1);
  const [origenRuta, setOrigenRuta] = useState("");
  const [filtroAplicado, setFiltroAplicado] = useState("");
  const [resultado, setResultado] = useState<ResultadoListado | null>(null);
  const [leadSeleccionado, setLeadSeleccionado] = useState<Lead | null>(null);

  // Mientras la ultima respuesta no sea la de la pagina y el filtro actuales, se esta cargando.
  const clave = `${page}|${filtroAplicado}`;
  const loading = resultado?.clave !== clave;
  const errorMsg = resultado && resultado.clave === clave ? resultado.errorMsg : null;

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;
    const claveActual = `${page}|${filtroAplicado}`;

    const params = new URLSearchParams({ page: String(page), maxItems: String(LEADS_POR_PAGINA) });
    if (filtroAplicado) {
      params.set("origen_ruta", filtroAplicado);
    }

    fetch(`${API_ENDPOINTS.LEADS_EDITOR_READ}?${params.toString()}`, { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) {
          const mensaje = await describeApiError(res, "No se pudo cargar la lista de contactos");
          if (!cancelled) setResultado({ clave: claveActual, pagina: null, errorMsg: mensaje });
          return;
        }

        const data = (await res.json()) as LeadsPagina;
        if (!cancelled) setResultado({ clave: claveActual, pagina: data, errorMsg: null });
      })
      .catch(() => {
        if (!cancelled) {
          setResultado({ clave: claveActual, pagina: null, errorMsg: "No se pudo cargar la lista de contactos." });
        }
      });

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, [page, filtroAplicado]);

  const aplicarFiltro = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    setFiltroAplicado(origenRuta.trim());
  };

  const quitarFiltro = () => {
    setOrigenRuta("");
    setPage(1);
    setFiltroAplicado("");
  };

  const leads = resultado?.pagina?.leads ?? [];
  const total = resultado?.pagina?.total ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / LEADS_POR_PAGINA));

  return (
    <>
      <Header
        title="Contactos web"
        subtitle={leadSeleccionado ? "Detalle del contacto" : "Contactos recibidos desde los formularios de la web"}
      />

      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          {leadSeleccionado ? (
            <div className="space-y-4 rounded-[10px] bg-surface p-6 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
              <h3 className="text-lg font-bold text-text-primary">{nombreCompleto(leadSeleccionado)}</h3>

              <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {CAMPOS_DETALLE.map((campo) => (
                  <div
                    key={campo.label}
                    className={`flex flex-col gap-1 ${campo.label === "Consulta" ? "md:col-span-2" : ""}`}
                  >
                    <dt className="text-sm font-bold text-text-secondary">{campo.label}</dt>
                    <dd className="whitespace-pre-wrap break-words text-sm text-text-primary">
                      {campo.valor(leadSeleccionado) || <span className="text-text-muted">—</span>}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLeadSeleccionado(null)}
                  className="rounded-lg border border-border px-4 py-2 text-text-secondary hover:bg-surface-hover"
                >
                  Volver al listado
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full">
              <div className="mb-4 flex flex-col sm:flex-row justify-between items-center gap-4 px-2">
                {/* Filtro por pagina de origen */}
                <form onSubmit={aplicarFiltro} className="flex w-full sm:w-1/2 gap-2">
                  <input
                    type="text"
                    placeholder="Filtrar por página de origen (p. ej. /contacto)"
                    value={origenRuta}
                    onChange={(e) => setOrigenRuta(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                  >
                    Filtrar
                  </button>
                  {filtroAplicado && (
                    <button
                      type="button"
                      onClick={quitarFiltro}
                      className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-surface-hover"
                    >
                      Quitar
                    </button>
                  )}
                </form>

                <span className="text-sm text-text-muted">
                  {total === 1 ? "1 contacto" : `${total} contactos`}
                </span>
              </div>

              {errorMsg && <div className="mb-4 text-danger">{errorMsg}</div>}

              <div className="overflow-x-auto rounded-[10px] bg-surface shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
                <table className="min-w-full bg-surface">
                  <thead className="border-b border-border bg-surface-alt">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase text-text-muted">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase text-text-muted">Nombre</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase text-text-muted">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase text-text-muted">Empresa</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase text-text-muted">Página de origen</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase text-text-muted">Consulta</th>
                      <th className="px-6 py-3 text-right text-xs font-medium uppercase text-text-muted">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {leads.length > 0 ? (
                      leads.map((lead) => (
                        <tr
                          key={lead.id}
                          onClick={() => setLeadSeleccionado(lead)}
                          className="cursor-pointer hover:bg-surface-hover"
                        >
                          <td className="px-6 py-4 text-sm text-text-muted whitespace-nowrap">{formatearFecha(lead.fecha_envio)}</td>
                          <td className="px-6 py-4 text-sm text-text-primary">{nombreCompleto(lead)}</td>
                          <td className="px-6 py-4 text-sm text-text-primary">{lead.email}</td>
                          <td className="px-6 py-4 text-sm text-text-primary">{lead.empresa ?? ""}</td>
                          <td className="px-6 py-4 text-sm text-text-muted">{lead.origen_ruta}</td>
                          <td className="px-6 py-4 text-sm text-text-primary max-w-xs truncate" title={lead.consulta ?? ""}>
                            {lead.consulta ?? ""}
                          </td>
                          <td className="px-6 py-4 text-right text-sm">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLeadSeleccionado(lead);
                              }}
                              className="rounded-md border border-border px-3 py-1.5 text-text-secondary hover:bg-primary/10"
                            >
                              Ver
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-10 text-center text-sm text-text-muted">
                          {loading
                            ? "Cargando..."
                            : filtroAplicado
                              ? `No hay contactos de la página "${filtroAplicado}".`
                              : "No hay contactos."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginacion */}
              <div className="mt-4 flex items-center justify-end gap-2 px-2 text-sm">
                <span className="text-text-muted">
                  Página {page} de {totalPaginas}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((prev) => prev - 1)}
                  disabled={loading || page <= 1}
                  className="rounded-md border border-border px-3 py-1.5 text-text-secondary hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={loading || page >= totalPaginas}
                  className="rounded-md border border-border px-3 py-1.5 text-text-secondary hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
