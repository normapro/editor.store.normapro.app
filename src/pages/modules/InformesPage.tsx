import { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import API_ENDPOINTS from "../../config/api";
import type { CategoriaLista, Informe } from "../../types";
import type { CampoEsquema } from "../../types/editor";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import { getEditorToken } from "../../auth/session";
import PdfInformeEditor from "../../components/campos/PdfInformeEditor";

const INFORME_FIELDS: CampoEsquema<Informe>[] = [
  { name: "titulo", label: "Título", type: "text" },
  { name: "slug", label: "Slug", type: "text" },
  { name: "categoria", label: "Categoría", type: "select", options: [], ayuda: "La lista se cambia en «Categorías»." },
  { name: "fecha", label: "Fecha", type: "date" },
  { name: "textoDescarga", label: "Texto descarga", type: "text" },
  { name: "imgPortada", label: "Imagen de portada", type: "imagen", ayuda: "Elige una imagen de la biblioteca o súbela. Un nombre escrito a mano se busca en public/informes/." },
  { name: "imgInforme", label: "Imagen del informe", type: "imagen", ayuda: "Elige una imagen de la biblioteca o súbela. Un nombre escrito a mano se busca en public/informes/." },
  { name: "prologo", label: "Contenido del informe", type: "contenido_informe" },
  { name: "indice", label: "Índice", type: "indice_informe" },
  { name: "responsables", label: "Autores", type: "autores_informe" },
];

export default function InformesPage() {
  const [modo, setModo] = useState<"listado" | "editor">("listado");
  const [idEdicion, setIdEdicion] = useState<number | string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [campos, setCampos] = useState(INFORME_FIELDS);

  useEffect(() => {
    // Evita setState cuando el componente se desmonta antes de acabar el fetch.
    let cancelled = false;

    fetch(API_ENDPOINTS.CATEGORIAS_INFORMES)
      .then(async (res) => {
        if (!res.ok) throw new Error("Error cargando categorías");
        const categorias = (await res.json()) as CategoriaLista[];
        if (!cancelled) {
          setCampos(INFORME_FIELDS.map((f) => (f.name === "categoria" ? { ...f, options: categorias.map((c) => c.description) } : f)));
        }
      })
      .catch((err) => console.error("Error cargando categorías:", err));

    // Limpieza del efecto.
    return () => {
      cancelled = true;
    };
  }, []);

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
    const confirmar = window.confirm("Vas a eliminar este informe. Esta acción no se puede deshacer. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.INFORMES_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar el informe"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar el informe.");
    }
  };

  return (
    <>
      <Header 
        title="Informes" 
        subtitle={modo === "listado" ? "Gestión de informes" : "Editor de informe"}
      />
      
      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          {modo === "listado" ? (
            <ListaRecurso<Informe>
              endpoint={API_ENDPOINTS.INFORMES}
              titleField="titulo"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <>
              <Editor<Informe>
                endpoint={API_ENDPOINTS.INFORMES}
                saveEndpoint={API_ENDPOINTS.INFORMES_EDITOR}
                fields={campos}
                idEdicion={idEdicion}
                onCerrar={cerrarEditor}
                onGuardado={onGuardado}
              />
              {/* El PDF va aparte: solo cuando el informe ya existe. */}
              {idEdicion !== null && <PdfInformeEditor idInforme={idEdicion} />}
            </>
          )}
        </div>
      </main>
    </>
  );
}