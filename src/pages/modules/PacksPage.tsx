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

const PACK_FIELDS: CampoEsquema<Pack>[] = [
  { name: "description", label: "Nombre", type: "text" },
  { name: "categoria", label: "Categoría", type: "select", options: ['Sistemas de Gestión ISO', 'Cumplimiento legal normativo', 'Prevención y seguridad operativa', 'Sectores específicos', 'Gestión de stakeholders'] },
  { name: "shortDescription", label: "Descripción corta", type: "text" },
  { name: "slug", label: "Slug", type: "text" },
  { name: "uriIcon", label: "Icono", type: "text", ayuda: "Solo el nombre del fichero, sin barra delante (p. ej. Grupo1234@2x.png). El fichero tiene que estar en public/ y en public/main/ de la web: la portada lo busca en main/ y el menú en la raíz. No lo dejes vacío: la web no tiene icono de respaldo y se ve roto." },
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
        const [resAmbitos] = await Promise.all([
          fetch(`${API_ENDPOINTS.AMBITOS}`)
        ]);

        if (!resAmbitos.ok) throw new Error("Error cargando opciones");

        const ambitosData = await resAmbitos.json();

        if (isMounted) {
          const opcionesAmbitos = ambitosData.map((a: any) => ({
            label: a.description,
            value: a.id_ambito
          }));

          setFields(PACK_FIELDS.map(f => {
            if (f.name === "id_ambito") {
              return { ...f, options: opcionesAmbitos };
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
      <main className="p-8">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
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
              extraBeforeActions={(
                <div className="space-y-4">
                  <RemoteRelationMultiSelector
                    title="Beneficios relacionados"
                    description="Asocia los beneficios que aplican a este pack."
                    createModeMessage="Guarda el pack primero para poder relacionarlo con beneficios."
                    entityId={idPackActual}
                    catalogEndpoint={API_ENDPOINTS.BENEFICIOS}
                    relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/beneficios`}
                    token={getEditorToken()}
                    optionIdField="id_beneficio"
                    optionLabelField="description"
                    relationIdsField="ids"
                    createBodyField="relationId"
                    openLabel="Seleccionar beneficios"
                  />

                  <RemoteRelationMultiSelector
                    title="Características relacionadas"
                    description="Asocia las características que aplican a este pack."
                    createModeMessage="Guarda el pack primero para poder relacionarlo con características."
                    entityId={idPackActual}
                    catalogEndpoint={API_ENDPOINTS.CARACTERISTICAS}
                    relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/caracteristicas`}
                    token={getEditorToken()}
                    optionIdField="id_caracteristica"
                    optionLabelField="description"
                    relationIdsField="ids"
                    createBodyField="relationId"
                    openLabel="Seleccionar características"
                  />

                  <RemoteRelationMultiSelector
                    title="Casos de uso relacionados"
                    description="Asocia los casos de uso que aplican a este pack."
                    createModeMessage="Guarda el pack primero para poder relacionarlo con casos de uso."
                    entityId={idPackActual}
                    catalogEndpoint={API_ENDPOINTS.CASOS_DE_USO}
                    relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/casos-de-uso`}
                    token={getEditorToken()}
                    optionIdField="id_casodeuso"
                    optionLabelField="description"
                    relationIdsField="ids"
                    createBodyField="relationId"
                    openLabel="Seleccionar casos de uso"
                  />

                  <RemoteRelationMultiSelector
                    title="FAQ relacionadas"
                    description="Asocia las FAQ que aplican a este pack."
                    createModeMessage="Guarda el pack primero para poder relacionarlo con FAQ."
                    entityId={idPackActual}
                    catalogEndpoint={API_ENDPOINTS.FAQ}
                    relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/faq`}
                    token={getEditorToken()}
                    optionIdField="id_faq"
                    optionLabelField="question"
                    relationIdsField="ids"
                    createBodyField="relationId"
                    openLabel="Seleccionar FAQ"
                  />

                  <RemoteRelationMultiSelector
                    title="Sectores relacionados"
                    description="Asocia los sectores que aplican a este pack."
                    createModeMessage="Guarda el pack primero para poder relacionarlo con sectores."
                    entityId={idPackActual}
                    catalogEndpoint={API_ENDPOINTS.SECTORES}
                    relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/sectores`}
                    token={getEditorToken()}
                    optionIdField="id_sector"
                    optionLabelField="description"
                    relationIdsField="ids"
                    createBodyField="relationId"
                    openLabel="Seleccionar sectores"
                  />

                  <RemoteRelationMultiSelector
                    title="Soluciones relacionadas"
                    description="Asocia las soluciones simples que aplican a este pack."
                    createModeMessage="Guarda el pack primero para poder relacionarlo con soluciones."
                    entityId={idPackActual}
                    catalogEndpoint={`${API_ENDPOINTS.SOLUCIONES_EDITOR_READ}/soluciones`}
                    relationEndpointBase={`${API_ENDPOINTS.PACKS_EDITOR}/relaciones/soluciones`}
                    token={getEditorToken()}
                    optionIdField="id_solucion"
                    optionLabelField="description"
                    relationIdsField="ids"
                    createBodyField="relationId"
                    openLabel="Seleccionar soluciones"
                  />
                </div>
              )}
            />
          )}
        </div>
      </main>
    </>
  );
}
