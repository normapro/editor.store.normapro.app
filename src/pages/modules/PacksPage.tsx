import { useEffect, useMemo, useState } from "react";
import Header from "../../components/layout/Header";
import { ListaRecurso } from "../../components/shared/ListaRecurso";
import API_ENDPOINTS from "../../config/api";
import type { Pack } from "../../types";
import type { CampoEsquema } from "../../types/editor";
import { Editor } from "../../components/shared/Editor";
import { describeApiError } from "../../components/shared/apiError";
import { getEditorToken } from "../../auth/session";
import { RemoteRelationMultiSelector } from "../../components/campos/RemoteRelationMultiSelector";
import { FichaApartados, type Apartado } from "../../components/shared/FichaApartados";
import type { ContextoCampos } from "../../types/editor";
import type { CategoriaLista } from "../../types";

const PACK_FIELDS: CampoEsquema<Pack>[] = [
  { name: "description", label: "Nombre", type: "text" },
  { name: "id_categoria", label: "Categoría", type: "select", options: [], ayuda: "La pestaña de la portada en la que sale. Las categorías se cambian en «Categorías»." },
  { name: "shortDescription", label: "Descripción corta", type: "text" },
  { name: "slug", label: "Slug", type: "text" },
  { name: "uriIcon", label: "Icono", type: "imagen", ayuda: "Elige una imagen de la biblioteca o súbela. Un nombre escrito a mano (p. ej. Grupo1234@2x.png) tiene que estar en public/ y en public/main/ de la web. No lo dejes vacío: la web no tiene icono de respaldo y se ve roto." },
  { name: "title", label: "Título", type: "text", ayuda: "No sale en la ficha: solo va a Google y a la pestaña del navegador cuando «Título web» está vacío." },
  { name: "subtitle", label: "Subtítulo", type: "text" },
  { name: "titleweb", label: "Título web", type: "text" },
  { name: "descriptionForHighLight", label: "Descripción destacada", type: "textarea" },
  { name: "problemaTitle", label: "Título problema", type: "text" },
  { name: "problemaPragma", label: "Texto bajo el título del problema", type: "textarea" },
  { name: "multimediaUri", label: "Dirección del vídeo o la imagen", type: "text", ayuda: "Vídeo: dirección de YouTube con watch?v= o embed/ (los enlaces youtu.be y shorts no se ven). Imagen: la dirección tal cual (https://… o /carpeta/fichero)." },
  { name: "multimediaTypeId", label: "Tipo de multimedia", type: "select", options: [{ label: "Vídeo de YouTube", value: "1" }, { label: "Imagen", value: "2" }], ayuda: "La web solo pinta un vídeo con «Vídeo de YouTube»; con «Imagen» o sin elegir, pinta la dirección como imagen." },
  { name: "solucionTitle", label: "Título solución", type: "text" },
  { name: "solucionPragma", label: "Texto bajo el título de la solución", type: "textarea" },
  { name: "caracteristicasTitle", label: "Título características", type: "text" },
  { name: "caracteristicasPragma", label: "Texto bajo el título de características", type: "textarea" },
  { name: "casosdeusoTitle", label: "Título casos de uso", type: "text" },
  { name: "casosdeusoPragma", label: "Texto bajo el título de casos de uso", type: "textarea" },
  { name: "beneficiosTitle", label: "Título beneficios", type: "text" },
  { name: "beneficiosPragma", label: "Texto bajo el título de beneficios", type: "textarea" },
  { name: "firstCtaTitle", label: "Primer CTA: título", type: "text" },
  { name: "firstCtaPragma", label: "Primer CTA: texto bajo el título", type: "textarea" },
  { name: "secondCtaTitle", label: "Segundo CTA: título", type: "text" },
  { name: "secondCtaPragma", label: "Segundo CTA: texto bajo el título", type: "textarea" },
  { name: "consultoriaTitle", label: "Título consultoría", type: "text" },
  { name: "consultoriaDescription", label: "Descripción consultoría", type: "textarea" },
  { name: "fraseCierre", label: "Frase de cierre", type: "textarea", ayuda: "Hoy la web no la muestra." },
  { name: "id_ambito", label: "Ámbito", type: "select", options: [] },
  { name: "orden", label: "Orden", type: "number" },
];

export default function PacksPage() {
  const [modo, setModo] = useState<"listado" | "editor">("listado");
  const [idEdicion, setIdEdicion] = useState<number | string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [PACK_FIELDS_OPTIONS, setFields] = useState(PACK_FIELDS);

  const idPackActual = useMemo(() => {
    if (idEdicion === null) {
      return null;
    }

    const parsed = Number(idEdicion);
    return Number.isFinite(parsed) ? parsed : null;
  }, [idEdicion]);

  useEffect(() => {
    let isMounted = true;

    const cargarOpcionesEditor = async () => {
      try {
        const [resAmbitos, resCategorias] = await Promise.all([
          fetch(`${API_ENDPOINTS.AMBITOS}`),
          fetch(API_ENDPOINTS.CATEGORIAS_PACKS)
        ]);

        if (!resAmbitos.ok || !resCategorias.ok) throw new Error("Error cargando opciones");

        const ambitosData = await resAmbitos.json();
        const categoriasData = (await resCategorias.json()) as CategoriaLista[];

        if (isMounted) {
          const opcionesAmbitos = ambitosData.map((a: any) => ({
            label: a.description,
            value: a.id_ambito
          }));
          const opcionesCategorias = categoriasData.map((c) => ({ label: c.description, value: c.id_categoria }));

          setFields(PACK_FIELDS.map(f => {
            if (f.name === "id_ambito") {
              return { ...f, options: opcionesAmbitos };
            }
            if (f.name === "id_categoria") {
              return { ...f, options: opcionesCategorias };
            }
            return f;
          }));
        }
      } catch (err) {
        console.error("Error cargando datos del editor:", err);
      }
    };

    cargarOpcionesEditor();

    return () => {
      isMounted = false;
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
    const confirmar = window.confirm("Vas a eliminar este pack. Esta acción no se puede deshacer. ¿Continuar?");
    if (!confirmar) {
      return;
    }

    const token = getEditorToken();
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_ENDPOINTS.PACKS_EDITOR}/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        window.alert(await describeApiError(res, "No se pudo eliminar el pack"));
        return;
      }

      setReloadKey((prev) => prev + 1);
    } catch {
      window.alert("No se pudo eliminar el pack.");
    }
  };

  return (
    <>
      <Header
        title="Packs"
        subtitle={modo === "listado" ? "Gestión de packs" : "Editor de pack"}
      />
      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          {modo === "listado" ? (
            <ListaRecurso<Pack>
              endpoint={API_ENDPOINTS.PACKS_EDITOR_READ}
              titleField="description"
              onAdd={abrirCrear}
              onEdit={abrirEditar}
              onDelete={onDelete}
              reloadKey={reloadKey}
            />
          ) : (
            <Editor<Pack>
              endpoint={API_ENDPOINTS.PACKS_EDITOR_READ}
              saveEndpoint={API_ENDPOINTS.PACKS_EDITOR}
              fields={PACK_FIELDS_OPTIONS}
              idEdicion={idEdicion}
              onCerrar={cerrarEditor}
              onGuardado={onGuardado}
              renderCampos={(ctx) => <FichaPack ctx={ctx} idPack={idPackActual} />}
            />
          )}
        </div>
      </main>
    </>
  );
}

// Apartados en el orden de la ficha de la web (store, PackDetalle.tsx).
function FichaPack({ ctx, idPack }: { ctx: ContextoCampos<Pack>; idPack: number | null }) {
  const apartados: Apartado<Pack>[] = [
    { clave: "cabecera", nombre: "Cabecera", campos: [
      { name: "description", estilo: "titular", placeholder: "Nombre del pack (es el título de la ficha)" },
      { name: "subtitle", estilo: "subtitulo", placeholder: "Subtítulo: una frase que explique para qué sirve" },
    ] },
    { clave: "problema", nombre: "Problema", campos: [
      { name: "problemaTitle", estilo: "titulo", placeholder: "Título del problema" },
      { name: "problemaPragma", estilo: "texto", placeholder: "Qué le pasa al cliente antes de contratar el pack" },
    ], nota: "Si se deja sin título, el apartado no sale en la web." },
    { clave: "video", nombre: "Vídeo o imagen", campos: [], video: { uri: "multimediaUri", tipo: "multimediaTypeId" }, nota: "Si se deja sin dirección, el hueco no sale en la web." },
    { clave: "solucion", nombre: "Solución", campos: [
      { name: "solucionTitle", estilo: "titulo", placeholder: "Título de la solución" },
      { name: "solucionPragma", estilo: "texto", placeholder: "Cómo lo resuelve el pack" },
    ] },
    { clave: "caracteristicas", nombre: "Características", campos: [
      { name: "caracteristicasTitle", estilo: "titulo", placeholder: "Título, p. ej. Qué incluye" },
      { name: "caracteristicasPragma", estilo: "texto", placeholder: "Texto bajo el título" },
    ], extra: (
      <RemoteRelationMultiSelector
        title="Características relacionadas"
        description="Asocia las características que aplican a este pack."
        createModeMessage="Guarda el pack primero para poder relacionarlo con características."
        entityId={idPack}
        catalogEndpoint={API_ENDPOINTS.CARACTERISTICAS}
        relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/caracteristicas`}
        token={getEditorToken()}
        optionIdField="id_caracteristica"
        optionLabelField="description"
        relationIdsField="ids"
        createBodyField="relationId"
        openLabel="Seleccionar características"
      />
    ) },
    { clave: "casos", nombre: "Casos de uso", campos: [
      { name: "casosdeusoTitle", estilo: "titulo", placeholder: "Título, p. ej. Para quién es" },
      { name: "casosdeusoPragma", estilo: "texto", placeholder: "Texto bajo el título" },
    ], extra: (
      <RemoteRelationMultiSelector
        title="Casos de uso relacionados"
        description="Asocia los casos de uso que aplican a este pack."
        createModeMessage="Guarda el pack primero para poder relacionarlo con casos de uso."
        entityId={idPack}
        catalogEndpoint={API_ENDPOINTS.CASOS_DE_USO}
        relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/casos-de-uso`}
        token={getEditorToken()}
        optionIdField="id_casodeuso"
        optionLabelField="description"
        relationIdsField="ids"
        createBodyField="relationId"
        openLabel="Seleccionar casos de uso"
      />
    ) },
    { clave: "beneficios", nombre: "Beneficios", campos: [
      { name: "beneficiosTitle", estilo: "titulo", placeholder: "Título, p. ej. Lo que ganas" },
      { name: "beneficiosPragma", estilo: "texto", placeholder: "Texto bajo el título" },
    ], extra: (
      <RemoteRelationMultiSelector
        title="Beneficios relacionados"
        description="Asocia los beneficios que aplican a este pack."
        createModeMessage="Guarda el pack primero para poder relacionarlo con beneficios."
        entityId={idPack}
        catalogEndpoint={API_ENDPOINTS.BENEFICIOS}
        relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/beneficios`}
        token={getEditorToken()}
        optionIdField="id_beneficio"
        optionLabelField="description"
        relationIdsField="ids"
        createBodyField="relationId"
        openLabel="Seleccionar beneficios"
      />
    ), nota: "Si no tiene ningún beneficio, el apartado entero no sale en la web." },
    { clave: "soluciones", nombre: "Soluciones incluidas", campos: [], extra: (
      <RemoteRelationMultiSelector
        title="Soluciones relacionadas"
        description="Asocia las soluciones simples que aplican a este pack."
        createModeMessage="Guarda el pack primero para poder relacionarlo con soluciones."
        entityId={idPack}
        catalogEndpoint={`${API_ENDPOINTS.SOLUCIONES_EDITOR_READ}/soluciones`}
        relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/soluciones`}
        token={getEditorToken()}
        optionIdField="id_solucion"
        optionLabelField="description"
        relationIdsField="ids"
        createBodyField="relationId"
        openLabel="Seleccionar soluciones"
      />
    ), nota: "Salen con su icono y enlazan a su ficha en el ámbito del pack. Si una solución no está dada de alta en ese ámbito, su enlace lleva a la portada (E-42)." },
    { clave: "consultoria", nombre: "Consultoría", campos: [
      { name: "consultoriaTitle", estilo: "titulo", placeholder: "Título de la consultoría" },
      { name: "consultoriaDescription", estilo: "texto", placeholder: "Qué incluye la consultoría" },
    ], nota: "Si se deja sin título, el apartado no sale en la web." },
    { clave: "contacto", nombre: "Caja de contacto", campos: [
      { name: "firstCtaPragma", estilo: "titulo", placeholder: "Frase de la caja, p. ej. ¿Hablamos?" },
      { name: "firstCtaTitle", estilo: "texto", etiqueta: "Texto del botón (vacío: «Solicita un diagnóstico gratuito»). También es el botón del final.", placeholder: "Solicita un diagnóstico gratuito", opcional: true },
    ] },
    { clave: "faq", nombre: "Preguntas frecuentes", campos: [], extra: (
      <RemoteRelationMultiSelector
        title="FAQ relacionadas"
        description="Asocia las FAQ que aplican a este pack."
        createModeMessage="Guarda el pack primero para poder relacionarlo con FAQ."
        entityId={idPack}
        catalogEndpoint={API_ENDPOINTS.FAQ}
        relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/faq`}
        token={getEditorToken()}
        optionIdField="id_faq"
        optionLabelField="question"
        relationIdsField="ids"
        createBodyField="relationId"
        openLabel="Seleccionar FAQ"
      />
    ), nota: "Si no tiene preguntas, el apartado no sale." },
    { clave: "cierre", nombre: "Cierre de la página", oscuro: true, campos: [
      { name: "secondCtaTitle", estilo: "titulo", placeholder: "Título del cierre" },
      { name: "secondCtaPragma", estilo: "texto", placeholder: "Texto del cierre. El botón es el mismo de la caja de contacto." },
    ] },
    { clave: "frase", nombre: "Frase de cierre", campos: [
      { name: "fraseCierre", estilo: "texto", placeholder: "Frase de cierre" },
    ], nota: "Se guarda, pero hoy la web no la pinta." },
  ];

  const titulo = ctx.texto("titleweb").trim() || `${ctx.texto("title").trim() || ctx.texto("description").trim()} | NormaPro`;

  return (
    <FichaApartados<Pack>
      ctx={ctx}
      apartados={apartados}
      ajustes={["id_categoria", "id_ambito", "orden", "slug", "uriIcon", "shortDescription", "descriptionForHighLight", "title", "titleweb"]}
      extraAjustes={(
      <RemoteRelationMultiSelector
        title="Sectores relacionados"
        description="Asocia los sectores que aplican a este pack."
        createModeMessage="Guarda el pack primero para poder relacionarlo con sectores."
        entityId={idPack}
        catalogEndpoint={API_ENDPOINTS.SECTORES}
        relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/sectores`}
        token={getEditorToken()}
        optionIdField="id_sector"
        optionLabelField="description"
        relationIdsField="ids"
        createBodyField="relationId"
        openLabel="Seleccionar sectores"
      />
      )}
      google={{
        titulo,
        descripcion: (ctx.texto("subtitle").trim() || ctx.texto("shortDescription").trim()),
        ruta: `soluciones › … › packs › ${ctx.texto("slug") || "direccion"}`,
        nota: "El título sale de «Título web» (Ajustes); si está vacío, de «Título» o del nombre, con «| NormaPro». La descripción es el subtítulo o, si falta, la descripción corta.",
      }}
      donde={["Su ficha dentro del ámbito elegido", "Listado de packs del ámbito (con la descripción corta)", "Menú de soluciones y portada (con el icono)", "Noticias que lo eligen como pack relacionado"]}
    />
  );
}
