import { useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import API_ENDPOINTS from "../../config/api";
import { getEditorToken } from "../../auth/session";
import type { Cliente } from "../../types/cliente";
import type { CampoEsquema } from "../../types/editor";
import { RemoteRelationMultiSelector } from "../../components/campos/RemoteRelationMultiSelector";

const CLIENTE_FIELDS: CampoEsquema<Cliente>[] = [
  { name: "description", label: "Nombre", type: "text" },
  { name: "url", label: "URL", type: "text", ayuda: "Dirección completa de la web del cliente, empezando por https://. Vacía, el logo enlaza a la propia página." },
  { name: "logo", label: "Logo", type: "text", ayuda: "Solo el nombre del fichero, sin barra delante. La web lo busca en public/logos/ y, sobre fondo oscuro, en public/logos/white/ (si no está, usa el de color)." },
  { name: "permisoweb", label: "Permiso web", type: "number", ayuda: "Hoy la web no lo tiene en cuenta." },
  { name: "logoType", label: "Tipo de logo", type: "select", options: ["square", "wide", "ultrawide"] }
];

export default function ClientesPage() {
  const [modo, setModo] = useState<"listado" | "editor">("listado");
  const [idEdicion, setIdEdicion] = useState<number | string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const idClienteActual = idEdicion;

  const abrirCrear = () => {
    setIdEdicion(null);
    setModo("editor");
  };

  const abrirEditar = (id: number | string) => {
    setIdEdicion(id);
    setModo("editor");
  };

  const cerrarEditor = () => {
    setModo("listado");
  };

  const onGuardado = () => {
    setReloadKey((prev) => prev + 1);
  };

  const onDelete = async (id: number | string) => {
    const confirmar = window.confirm("Vas a eliminar este cliente. Esta acción no se puede deshacer y afectará a los recursos relacionados. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.CLIENTES_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar el cliente"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar el cliente.");
    }
  };

  return (
    <>
      <Header 
        title="Clientes" 
        subtitle={modo === "listado" ? "Gestión de clientes" : "Editor de cliente"}
      />
      
      <main className="p-8">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          {modo === "listado" ? (
            <ListaRecurso<Cliente>
              endpoint={`${API_ENDPOINTS.CLIENTES}?maxItems=1000`}
              titleField="description"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Cliente>
              endpoint={API_ENDPOINTS.CLIENTES}
              saveEndpoint={API_ENDPOINTS.CLIENTES_EDITOR}
              fields={CLIENTE_FIELDS}
              idEdicion={idEdicion}
              onCerrar={cerrarEditor}
              onGuardado={onGuardado}
              extraBeforeActions={(
                <RemoteRelationMultiSelector
                  title="Sectores relacionados"
                  description="Selecciona los sectores asociados a este cliente."
                  createModeMessage="Guarda el cliente primero para poder relacionarlo con sectores."
                  entityId={idClienteActual}
                  catalogEndpoint={API_ENDPOINTS.SECTORES}
                  relationEndpointBase={`${API_ENDPOINTS.CLIENTES_EDITOR}/sectores`}
                  token={getEditorToken()}
                  optionIdField="id_sector"
                  optionLabelField="description"
                  relationIdsField="id_sectores"
                  createBodyField="id_sector"
                  openLabel="Seleccionar sectores"
                />
              )}
            />
          )}
        </div>
      </main>
    </>
  );
}