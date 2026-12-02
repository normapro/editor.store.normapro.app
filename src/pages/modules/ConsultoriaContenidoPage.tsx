import { useParams } from "react-router-dom";
import API_ENDPOINTS from "../../config/api";
import LandingContenidoEditor from "./shared/LandingContenidoEditor";

export default function ConsultoriaContenidoPage() {
  const { id } = useParams();

  return (
    <LandingContenidoEditor
      id={id ?? null}
      title="Editor de contenido"
      subtitle="Edición visual de bloques de la consultoría"
      itemLabel="Consultoría"
      backTo="/consultorias"
      backLabel="Volver a consultorías"
      endpoint={API_ENDPOINTS.CONSULTORIA_EDITOR_READ}
      saveEndpoint={API_ENDPOINTS.CONSULTORIA_EDITOR}
      contentField="contenidos"
    />
  );
}
