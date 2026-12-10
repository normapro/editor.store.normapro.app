import { useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import API_ENDPOINTS from "../../config/api";
import { authHeaders } from "../../auth/session";
import type { CampoEsquema } from "../../types/editor";
import type { Curso } from "../../types";

// Campos de la especificación de la Academia (docs/academia, apartado 11). Es solo el catálogo público:
// la formación se sigue haciendo en FormaPro.
const CURSO_FIELDS: CampoEsquema<Curso>[] = [
  { name: "titulo", label: "Título", type: "text", ayuda: "El mismo que en FormaPro: sale igual en la tarjeta y en la ficha." },
  {
    name: "estado",
    label: "Estado",
    type: "select",
    options: [
      { label: "Borrador", value: "borrador" },
      { label: "En revisión", value: "revision" },
      { label: "Publicado", value: "publicado" },
      { label: "Archivado", value: "archivado" },
    ],
    ayuda: "Solo «Publicado» se ve en la web.",
  },
  { name: "slug", label: "Slug", type: "text", ayuda: "La dirección de la ficha: /formacion/<slug>. Vacío, se hace del título. Cambiarlo rompe los enlaces que ya haya." },
  { name: "materia", label: "Materia", type: "text", ayuda: "Sirve para el filtro del catálogo. Escríbela siempre igual." },
  { name: "resumen", label: "Resumen", type: "textarea", ayuda: "Dos o tres líneas para la tarjeta." },
  { name: "portada", label: "Portada", type: "imagen", ayuda: "La portada original del curso, con permiso para publicarla." },
  { name: "destinatarios", label: "A quién se dirige", type: "textarea" },
  { name: "objetivos", label: "Qué aprenderás", type: "textarea", ayuda: "Uno por línea." },
  { name: "programa", label: "Programa", type: "textarea", ayuda: "Un tema por línea." },
  { name: "docente", label: "Docente", type: "text", ayuda: "Solo si está confirmado." },
  { name: "docente_bio", label: "Sobre el docente", type: "textarea" },
  { name: "modalidad", label: "Modalidad", type: "text", ayuda: "Por ejemplo: online en FormaPro, a tu ritmo." },
  { name: "duracion", label: "Duración", type: "text", ayuda: "Vacía si no se sabe; nunca «0 minutos»." },
  { name: "evaluacion", label: "Evaluación", type: "text" },
  { name: "certificado", label: "Certificado", type: "text", ayuda: "Solo si están confirmadas sus condiciones. Si es propio, «Certificado propio de INICIE»; no lo llames oficial." },
  {
    name: "destacado",
    label: "Destacado en la portada",
    type: "select",
    options: [
      { label: "No", value: "false" },
      { label: "Sí", value: "true" },
    ],
    ayuda: "La portada enseña tres. Si ya hay tres publicados, quita uno antes.",
  },
  { name: "orden_destacado", label: "Orden en la portada", type: "number" },
  { name: "orden", label: "Orden en el catálogo", type: "number" },
  { name: "fecha_revision", label: "Revisión normativa", type: "date", ayuda: "Solo cuando se revisa el contenido del curso, no por cambios de diseño." },
];

export default function CursosPage() {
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

  const onDelete = async (id: number | string) => {
    if (!window.confirm("Vas a eliminar este curso del catálogo de la web. En FormaPro no cambia nada. ¿Continuar?")) {
      return;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.CURSOS_EDITOR}/${id}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar el curso"));
        return;
      }
      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar el curso.");
    }
  };

  return (
    <>
      <Header title="Cursos" subtitle={modo === "listado" ? "Catálogo público de la Academia" : "Editor de curso"} />

      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          {modo === "listado" ? (
            <ListaRecurso<Curso>
              endpoint={API_ENDPOINTS.CURSOS_EDITOR}
              titleField="titulo"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Curso>
              endpoint={API_ENDPOINTS.CURSOS_EDITOR}
              saveEndpoint={API_ENDPOINTS.CURSOS_EDITOR}
              fields={CURSO_FIELDS}
              idEdicion={idEdicion}
              onCerrar={() => setModo("listado")}
              onGuardado={() => setReloadKey((prev) => prev + 1)}
            />
          )}
        </div>
      </main>
    </>
  );
}
