import { useMemo, useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import API_ENDPOINTS from "../../config/api";
import type { Solucion } from "../../types";
import type { CampoEsquema } from "../../types/editor";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import { RemoteRelationMultiSelector } from "../../components/campos/RemoteRelationMultiSelector";
import { getEditorToken } from "../../auth/session";
import { FichaApartados, type Apartado } from "../../components/shared/FichaApartados";
import type { ContextoCampos } from "../../types/editor";

const SOLUCION_FIELDS: CampoEsquema<Solucion>[] = [
  { name: "description", label: "Nombre", type: "text" },
  { name: "title", label: "Título", type: "text" },
  { name: "subtitle", label: "Subtítulo", type: "text" },
  { name: "icon", label: "Ícono", type: "text", ayuda: "No es una imagen: clase de Font Awesome de dos palabras (p. ej. fas fa-shield-halved). Vacía o mal escrita, la web pinta «?»." },
  { name: "slug", label: "Slug", type: "text"},
  { name: "titleweb", label: "Título web", type: "text" },
  { name: "multimediaUri", label: "Dirección del vídeo o la imagen", type: "text", ayuda: "Vídeo: dirección de YouTube con watch?v= o embed/ (los enlaces youtu.be y shorts no se ven). Imagen: la dirección tal cual (https://… o /carpeta/fichero)." },
  { name: "multimediaTypeId", label: "Tipo de multimedia", type: "select", options: [{ label: "Vídeo de YouTube", value: "1" }, { label: "Imagen", value: "2" }], ayuda: "La web solo pinta un vídeo con «Vídeo de YouTube»; con «Imagen» o sin elegir, pinta la dirección como imagen." },
  { name: "problemaTitle", label: "Título del problema", type: "text" },
  { name: "problemaPragma", label: "Texto bajo el título del problema", type: "textarea" },
  { name: "solucionTitle", label: "Título de la solución", type: "text" },
  { name: "solucionPragma", label: "Texto bajo el título de la solución", type: "textarea" },
  { name: "caracteristicasTitle", label: "Título de características", type: "text" },
  { name: "caracteristicasPragma", label: "Texto bajo el título de características", type: "textarea" },
  { name: "casosdeusoTitle", label: "Título de casos de uso", type: "text" },
  { name: "casosdeusoPragma", label: "Texto bajo el título de casos de uso", type: "textarea" },
  { name: "beneficiosTitle", label: "Título de beneficios", type: "text" },
  { name: "beneficiosPragma", label: "Texto bajo el título de beneficios", type: "textarea" },
  { name: "firstCtaTitle", label: "Título del primer CTA", type: "text" },
  { name: "firstCtaPragma", label: "Texto bajo el título del primer CTA", type: "textarea" },
  { name: "secondCtaTitle", label: "Título del segundo CTA", type: "text" },
  { name: "secondCtaPragma", label: "Texto bajo el título del segundo CTA", type: "textarea" }
];

export default function SolucionesPage() {
  const [modo, setModo] = useState<"listado" | "editor">("listado");
  const [idEdicion, setIdEdicion] = useState<number | string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const idSolucionActual = useMemo(() => {
    if (idEdicion === null) {
      return null;
    }

    const parsed = Number(idEdicion);
    return Number.isFinite(parsed) ? parsed : null;
  }, [idEdicion]);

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
    const confirmar = window.confirm("Vas a eliminar esta solución. Esta acción no se puede deshacer y afectará a los recursos asociados. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.SOLUCIONES_EDITOR}/soluciones/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar la solución"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar la solución.");
    }
  };

  return (
    <>
      <Header 
        title="Soluciones" 
        subtitle={modo === "listado" ? "Gestión de soluciones" : "Editor de solución"}
      />
      
      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          {modo === "listado" ? (
            <ListaRecurso<Solucion>
              endpoint={API_ENDPOINTS.SOLUCIONES_EDITOR_READ + "/soluciones"}
              titleField="description"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Solucion>
              endpoint={API_ENDPOINTS.SOLUCIONES_EDITOR_READ + "/soluciones"}
              saveEndpoint={`${API_ENDPOINTS.SOLUCIONES_EDITOR}/soluciones`}
              fields={SOLUCION_FIELDS}
              idEdicion={idEdicion}
              onCerrar={cerrarEditor}
              onGuardado={onGuardado}
              renderCampos={(ctx) => <FichaSolucion ctx={ctx} idSolucion={idSolucionActual} />}
            />
          )}
        </div>
      </main>
    </>
  );
}
const PUNTOS_DESDE_SU_PANTALLA = "en su pantalla del menú (cada punto elige las soluciones por ámbito donde sale).";

// Apartados en el orden de la ficha de la web (store, SolucionDetalle.tsx).
function FichaSolucion({ ctx, idSolucion }: { ctx: ContextoCampos<Solucion>; idSolucion: number | null }) {
  const apartados: Apartado<Solucion>[] = [
    { clave: "cabecera", nombre: "Cabecera", campos: [
      { name: "title", estilo: "titular", placeholder: "Título de la ficha" },
      { name: "subtitle", estilo: "subtitulo", placeholder: "Subtítulo: una frase que explique para qué sirve" },
    ] },
    { clave: "contacto", nombre: "Caja de contacto (columna derecha)", campos: [
      { name: "firstCtaPragma", estilo: "titulo", placeholder: "Frase de la caja, p. ej. ¿Lo vemos con tus procesos?" },
      { name: "firstCtaTitle", estilo: "texto", etiqueta: "Texto del botón (vacío: «Solicita un diagnóstico gratuito»). También es el botón del final.", placeholder: "Solicita un diagnóstico gratuito", opcional: true },
    ] },
    { clave: "problema", nombre: "Problema", campos: [
      { name: "problemaTitle", estilo: "titulo", placeholder: "Título del problema" },
      { name: "problemaPragma", estilo: "texto", placeholder: "Qué le pasa al cliente antes de usar la solución" },
    ], extra: (
      <RemoteRelationMultiSelector
        title="Problemas relacionados"
        description="Selecciona los problemas que quieras asociar a esta solución simple."
        createModeMessage="Guarda la solución primero para poder relacionarla con problemas."
        entityId={idSolucion}
        catalogEndpoint={API_ENDPOINTS.PROBLEMAS}
        relationEndpointBase={`${API_ENDPOINTS.SOLUCIONES_EDITOR}/problemas`}
        token={getEditorToken()}
        optionIdField="id_problema"
        optionLabelField="description"
        relationIdsField="id_problemas"
        createBodyField="id_problema"
        openLabel="Seleccionar problemas"
      />
    ), nota: "Hoy la web no pinta la lista de problemas de una solución (E-28, pendiente del diseño de Ana)." },
    { clave: "video", nombre: "Vídeo o imagen", campos: [], video: { uri: "multimediaUri", tipo: "multimediaTypeId" } },
    { clave: "solucion", nombre: "Solución", campos: [
      { name: "solucionTitle", estilo: "titulo", placeholder: "Título de la solución" },
      { name: "solucionPragma", estilo: "texto", placeholder: "Cómo lo resuelve NormaPro" },
    ] },
    { clave: "caracteristicas", nombre: "Características", campos: [
      { name: "caracteristicasTitle", estilo: "titulo", placeholder: "Título, p. ej. Qué incluye" },
      { name: "caracteristicasPragma", estilo: "texto", placeholder: "Texto bajo el título" },
    ], nota: `Los puntos se añaden en «Características», ${PUNTOS_DESDE_SU_PANTALLA}` },
    { clave: "casos", nombre: "Casos de uso", campos: [
      { name: "casosdeusoTitle", estilo: "titulo", placeholder: "Título, p. ej. Para quién es" },
      { name: "casosdeusoPragma", estilo: "texto", placeholder: "Texto bajo el título" },
    ], nota: `Los puntos se añaden en «Casos de uso», ${PUNTOS_DESDE_SU_PANTALLA}` },
    { clave: "beneficios", nombre: "Beneficios", campos: [
      { name: "beneficiosTitle", estilo: "titulo", placeholder: "Título, p. ej. Lo que ganas" },
      { name: "beneficiosPragma", estilo: "texto", placeholder: "Texto bajo el título" },
    ], nota: `Sin ningún beneficio, el apartado entero no sale en la web. Los puntos se añaden en «Beneficios», ${PUNTOS_DESDE_SU_PANTALLA}` },
    { clave: "faq", nombre: "Preguntas frecuentes", campos: [], nota: `Las preguntas se añaden en «FAQ», ${PUNTOS_DESDE_SU_PANTALLA} Sin preguntas, el apartado no sale.` },
    { clave: "cierre", nombre: "Cierre de la página", oscuro: true, campos: [
      { name: "secondCtaTitle", estilo: "titulo", placeholder: "Título del cierre" },
      { name: "secondCtaPragma", estilo: "texto", placeholder: "Texto del cierre. El botón es el mismo de la caja de contacto." },
    ] },
  ];

  const titulo = ctx.texto("titleweb").trim() || `${ctx.texto("title").trim() || ctx.texto("description").trim()} | NormaPro`;

  return (
    <FichaApartados<Solucion>
      ctx={ctx}
      apartados={apartados}
      ajustes={["description", "slug", "icon", "titleweb"]}
      google={{
        titulo,
        descripcion: ctx.texto("subtitle").trim(),
        ruta: `soluciones › … › ${ctx.texto("slug") || "direccion"}`,
        nota: "El título sale de «Título web» (Ajustes); si está vacío, del título de la cabecera con «| NormaPro». La descripción es el subtítulo.",
      }}
      donde={["Su ficha en cada ámbito donde está dada de alta", "Las fichas por sector heredan estos textos (Soluciones-Ámbitos-Sectores)", "Packs que la incluyen y noticias relacionadas"]}
    />
  );
}
