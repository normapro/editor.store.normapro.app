import { Link, useNavigate } from "react-router-dom";
import Header from "../../../components/layout/Header";
import { Editor } from "../../../components/shared/Editor";
import { LANDING_COMPONENT_LIBRARY } from "../../../config/componentLibraries";
import type { CampoEsquema } from "../../../types/editor";

type LandingContenidoEditorProps = {
  id: string | null;
  title: string;
  subtitle: string;
  itemLabel: string;
  backTo: string;
  backLabel: string;
  endpoint: string;
  saveEndpoint: string;
  contentField: string;
};

type GenericRecord = Record<string, unknown>;

export default function LandingContenidoEditor({
  id,
  title,
  subtitle,
  itemLabel,
  backTo,
  backLabel,
  endpoint,
  saveEndpoint,
  contentField,
}: LandingContenidoEditorProps) {
  const navigate = useNavigate();

  const fields: CampoEsquema<GenericRecord>[] = [
    {
      name: contentField as keyof GenericRecord,
      label: "Contenido",
      type: "componentes_json",
      componentLibrary: LANDING_COMPONENT_LIBRARY,
    },
  ];

  return (
    <>
      <Header title={title} subtitle={subtitle} />

      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-surface p-4 shadow-[0_4px_16px_rgba(1,13,61,0.06)]">
            <div className="text-[14px] text-text-muted">
              {itemLabel} n.º <span className="font-bold text-text-primary">{id}</span>
            </div>
            <Link to={backTo} className="inline-flex h-10 items-center rounded-[10px] border border-accent px-4 text-[14px] font-extrabold text-text-primary hover:bg-surface-hover">
              {backLabel}
            </Link>
          </div>

          <Editor<GenericRecord>
            endpoint={endpoint}
            saveEndpoint={saveEndpoint}
            fields={fields}
            idEdicion={id}
            onCerrar={() => {
              navigate(backTo);
            }}
          />
        </div>
      </main>
    </>
  );
}
