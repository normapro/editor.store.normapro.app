import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import API_ENDPOINTS from "../../config/api";
import type { Consultoria } from "../../types";
import type { CampoEsquema } from "../../types/editor";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import { getEditorToken } from "../../auth/session";

const CONSULTORIA_FIELDS: CampoEsquema<Consultoria>[] = [
  { name: "description", label: "Título", type: "text" },
  { name: "slug", label: "Slug", type: "text" },
  { name: "uriIcon", label: "Icono", type: "text", ayuda: "Solo el nombre del fichero, sin barra delante. La web lo busca en public/main/. No lo dejes vacío: la web no tiene icono de respaldo y se ve roto." },
  { name: "shortDescription", label: "Descripción", type: "text" },
];

export default function ConsultoriasPage() {
  const navigate = useNavigate();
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

  const abrirEditorContenido = () => {
    if (idEdicion === null) {
      window.alert("Primero crea y guarda la consultoría. Luego podrás editar su contenido.");
      return;
    }

    navigate(`/consultorias/${idEdicion}/contenido`);
  };

  const onDelete = async (id: number | string) => {
    const confirmar = window.confirm("Vas a eliminar esta consultoría. Esta acción no se puede deshacer. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.CONSULTORIA_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar la consultoría"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar la consultoría.");
    }
  };

  return (
    <>
      <Header 
        title="Consultorías" 
        subtitle={modo === "listado" ? "Gestión de consultorías" : "Editor de consultoría"}
      />
      
      <main className="p-8">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          {modo === "listado" ? (
            <ListaRecurso<Consultoria>
              endpoint={API_ENDPOINTS.CONSULTORIA}
              titleField="description"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Consultoria>
              endpoint={API_ENDPOINTS.CONSULTORIA_EDITOR_READ}
              saveEndpoint={API_ENDPOINTS.CONSULTORIA_EDITOR}
              fields={CONSULTORIA_FIELDS}
              preserveFields={["contenidos"]}
              idEdicion={idEdicion}
              onCerrar={cerrarEditor}
              onGuardado={onGuardado}
              extraBeforeActions={(
                <div className="flex justify-start">
                  <button
                    type="button"
                    className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-surface-hover"
                    onClick={abrirEditorContenido}
                  >
                    Editar contenido
                  </button>
                </div>
              )}
            />
          )}
        </div>
      </main>
    </>
  );
}