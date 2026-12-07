import { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import API_ENDPOINTS from "../../config/api";
import { getEditorToken } from "../../auth/session";
import type { Actualidad } from "../../types/actualidad";
import type { CampoEsquema } from "../../types/editor";
import { ActualidadNoticia } from "./ActualidadNoticia";

const ACTUALIDAD_FIELDS: CampoEsquema<Actualidad>[] = [
  { name: "title", label: "Título", type: "text" },
  { name: "slug", label: "Slug", type: "text", soloAlCrear: true }, // La API no cambia el slug al editar
  { name: "fecha", label: "Fecha", type: "date" },
  { name: "categoria", label: "Categoría", type: "multiselect", options: ["Destacadas", "Tecnología", "Salud", 'Medioambiente', 'Digitalización', 'Formación', 'Industria', 'Seguridad alimentaria'] },
  { name: "id_pack", label: "Pack", type: "select" },
  { name: "id_soluciones", label: "Soluciones relacionadas (ids)", type: "text", ayuda: "Números de id de las soluciones, separados por comas (p. ej. 3,15). Un id que no exista no da error: esa solución simplemente no sale." },
  { name: "imagen", label: "Imagen", type: "text", ayuda: "Ruta dentro de public/ de la web, sin barra delante: las fotos están en actualidad/, así que se escribe actualidad/<fichero>. También vale una dirección https." },
  { name: "content", label: "Contenido", type: "paragraphs", ayuda: "Párrafos de texto. En el modelo artículo, usa mejor «Texto con formato»." },
  { name: "tipo", label: "Modelo de entrada", type: "select", options: ["noticia", "video", "articulo"], ayuda: "noticia: con foto (el de siempre) · video: el vídeo va arriba · articulo: texto con formato. Vacío = noticia." },
  { name: "entradilla", label: "Entradilla", type: "textarea", ayuda: "Frase que resume la entrada, bajo el título. Máximo 400 caracteres." },
  { name: "pie_foto", label: "Pie de foto", type: "text" },
  { name: "url_original", label: "Publicación original", type: "text", ayuda: "Dirección https del post en LinkedIn u otra red. Sale como botón." },
  { name: "evento", label: "Ficha del evento", type: "evento", ayuda: "Solo si la noticia es de un evento. Vacío = no sale." },
  { name: "video_url", label: "Vídeo de YouTube", type: "text", ayuda: "Obligatorio en el modelo video. Sale detrás del aviso de cookies." },
  { name: "galeria", label: "Galería de fotos", type: "galeria", ayuda: "Opcional. Hasta 12 fotos debajo del texto." },
  { name: "cuerpo_html", label: "Texto con formato", type: "html", ayuda: "Modelo artículo: subtítulos, listas, enlaces y citas." },
  { name: "puntos_clave", label: "Lo que debes saber", type: "paragraphs", ayuda: "Modelo artículo: hasta 6 frases cortas en una caja." },
  { name: "cita", label: "Frase destacada", type: "textarea" },
  { name: "cita_autor", label: "Autor de la frase destacada", type: "text" },
];

export default function ActualidadPage() {
  const [modo, setModo] = useState<"listado" | "editor">("listado");
  const [idEdicion, setIdEdicion] = useState<number | string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [ACTUALIDAD_FIELDS_OPTIONS, setFields] = useState(ACTUALIDAD_FIELDS);

  useEffect(() => {
    let isMounted = true;

    const cargarPacks = async () => {
      try {
        const res = await fetch(`${API_ENDPOINTS.LISTPACKS}?maxItems=1000`);
        if (!res.ok) throw new Error("Error en red");
        const packs = await res.json();

        if (isMounted) {
          const opciones = packs.map((p: any) => ({
            label: p.description,
            value: p.id_pack
          }));

          setFields(ACTUALIDAD_FIELDS.map(f => 
            f.name === "id_pack" ? { ...f, options: opciones } : f
          ));
        }
      } catch (err) {
        console.error("Error cargando packs:", err);
      }
    };

    cargarPacks();

    return () => { isMounted = false; };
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
    const confirmar = window.confirm("Vas a eliminar esta noticia. Esta acción no se puede deshacer. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.ACTUALIDAD_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar la noticia"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar la noticia.");
    }
  };

  return (
    <>
      <Header 
        title="Actualidad" 
        subtitle={modo === "listado" ? "Gestión de noticias" : "Editor de noticia"}
      />
      
      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          {modo === "listado" ? (
            <ListaRecurso<Actualidad>
              endpoint={API_ENDPOINTS.ACTUALIDAD}
              titleField="title"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Actualidad>
              endpoint={API_ENDPOINTS.ACTUALIDAD}
              saveEndpoint={API_ENDPOINTS.ACTUALIDAD_EDITOR}
              fields={ACTUALIDAD_FIELDS_OPTIONS}
              idEdicion={idEdicion}
              onCerrar={cerrarEditor}
              onGuardado={onGuardado}
              renderCampos={(ctx) => <ActualidadNoticia ctx={ctx} />}
            />
          )}
        </div>
      </main>
    </>
  );
}