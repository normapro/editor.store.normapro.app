import { useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import API_ENDPOINTS from "../../config/api";
import type { Ambito } from "../../types";
import type { CampoEsquema } from "../../types/editor";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import { getEditorToken } from "../../auth/session";

const AMBITO_FIELDS: CampoEsquema<Ambito>[] = [
  { name: "description", label: "Nombre", type: "text" },
  { name: "textoweb", label: "Texto web", type: "textarea", ayuda: "No sale en la página: va a Google como descripción del ámbito, salvo que el ámbito tenga una fijada en el código de la web." },
  { name: "prefijo", label: "Prefijo", type: "text", ayuda: "Hoy la web no lo muestra." },
  { name: "slug", label: "Slug", type: "text" },
  { name: "orden", label: "Orden", type: "number" },
];

export default function AmbitosPage() {
  const [modo, setModo] = useState<"listado" | "editor">("listado");
  const [idEdicion, setIdEdicion] = useState<number | string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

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
    const confirmar = window.confirm("Vas a eliminar este ámbito. Esta acción no se puede deshacer y afectará a los recursos asociados. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.AMBITOS_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar el ámbito"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar el ámbito.");
    }
  };

  return (
    <>
      <Header 
        title="Ámbitos" 
        subtitle={modo === "listado" ? "Gestión de ámbitos" : "Editor de ámbito"}
      />
      
      <main className="p-8">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          {modo === "listado" ? (
            <ListaRecurso<Ambito>
              endpoint={API_ENDPOINTS.AMBITOS}
              titleField="description"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Ambito>
              endpoint={API_ENDPOINTS.AMBITOS}
              saveEndpoint={API_ENDPOINTS.AMBITOS_EDITOR}
              fields={AMBITO_FIELDS}
              idEdicion={idEdicion}
              onCerrar={cerrarEditor}
              onGuardado={onGuardado}
            />
          )}
        </div>
      </main>
    </>
  );
}