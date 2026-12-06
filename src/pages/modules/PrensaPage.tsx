import { useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import API_ENDPOINTS from "../../config/api";
import type { AparicionPrensa } from "../../types";
import type { CampoEsquema } from "../../types/editor";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import { getEditorToken } from "../../auth/session";

// Campos de la página «Apariciones en prensa» del Instituto. La fecha ordena el listado de la web.
const PRENSA_FIELDS: CampoEsquema<AparicionPrensa>[] = [
  { name: "title", label: "Título", type: "text" },
  { name: "subtitle", label: "Subtítulo (medio o resumen)", type: "text" },
  { name: "link", label: "Enlace a la noticia", type: "text" },
  { name: "fecha", label: "Fecha", type: "date" },
];

export default function PrensaPage() {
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
    const confirmar = window.confirm("Vas a eliminar esta aparición en prensa. Esta acción no se puede deshacer. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.PRENSA_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar la aparición en prensa"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar la aparición en prensa.");
    }
  };

  return (
    <>
      <Header
        title="Prensa"
        subtitle={modo === "listado" ? "Gestión de apariciones en prensa" : "Editor de aparición en prensa"}
      />

      <main className="p-8">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          {modo === "listado" ? (
            <ListaRecurso<AparicionPrensa>
              endpoint={API_ENDPOINTS.PRENSA}
              titleField="title"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<AparicionPrensa>
              endpoint={API_ENDPOINTS.PRENSA}
              saveEndpoint={API_ENDPOINTS.PRENSA_EDITOR}
              fields={PRENSA_FIELDS}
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
