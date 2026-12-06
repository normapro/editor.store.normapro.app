import type { ComponentLibraryItem, ComponentPropDefinition } from "../types/editor";

const HERO_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "stringList", defaultValue: [] },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "stringList", defaultValue: [] },
  { key: "cta", label: "Llamada a la acción (CTA)", type: "text", defaultValue: "" },
  { key: "imgType", label: "Tipo de imagen (img o lottie)", type: "text", defaultValue: "img" },
  { key: "imgUrl", label: "Imagen", type: "text", defaultValue: "" },
  { key: "backgroundImg", label: "Imagen de fondo", type: "text", defaultValue: "" },
  { key: "backgroundRepeat", label: "Repetición del fondo", type: "text", defaultValue: "no-repeat" },
  { key: "backgroundSize", label: "Tamaño del fondo", type: "text", defaultValue: "cover" },
  { key: "backgroundPositionX", label: "Posición horizontal del fondo", type: "text", defaultValue: "center" },
];

const TEXT_SECTION_SCHEMA: ComponentPropDefinition[] = [
  { key: "background", label: "Fondo", type: "text", required: true, defaultValue: "" },
  { key: "level1", label: "Texto de nivel 1", type: "stringList", defaultValue: [] },
  { key: "level2", label: "Texto de nivel 2", type: "stringList", defaultValue: [] },
  { key: "level3", label: "Texto de nivel 3", type: "stringList", defaultValue: [] },
  { key: "level4", label: "Texto de nivel 4", type: "stringList", defaultValue: [] },
  { key: "level5", label: "Texto de nivel 5", type: "stringList", defaultValue: [] },
  { key: "level6", label: "Texto de nivel 6", type: "stringList", defaultValue: [] },
  { key: "level7", label: "Texto de nivel 7", type: "stringList", defaultValue: [] },
  { key: "level8", label: "Texto de nivel 8", type: "stringList", defaultValue: [] },
  { key: "level9", label: "Texto de nivel 9", type: "stringList", defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", defaultValue: "" },
  { key: "remarkableText", label: "Texto destacado", type: "text", defaultValue: "" },
  { key: "remarkableText2", label: "Texto destacado 2", type: "text", defaultValue: "" },
  { key: "remarkableText3", label: "Texto destacado 3", type: "text", defaultValue: "" },
];

const VIDEO_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "items", label: "Elementos", type: "stringList", required: true, defaultValue: [] },
  { key: "url_video", label: "Dirección del vídeo de YouTube", type: "text", defaultValue: "" },
  { key: "buttonText", label: "Texto del botón", type: "text", defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", defaultValue: "" },
];

const FAQ_SCHEMA: ComponentPropDefinition[] = [
  { key: "faqs", label: "Preguntas frecuentes", type: "json", required: true, defaultValue: [] },
];

const QUESTIONS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "intro", label: "Introducción", type: "json", defaultValue: "" },
  { key: "preQuestionsText", label: "Texto antes de las preguntas", type: "text", defaultValue: "" },
  { key: "questions", label: "Preguntas", type: "stringList", defaultValue: [] },
  { key: "bigMarkText", label: "Texto grande destacado", type: "text", defaultValue: "" },
  { key: "buttonText", label: "Texto del botón", type: "text", defaultValue: "" },
  { key: "background", label: "Fondo", type: "text", defaultValue: "white" },
];

const CLIENT_CAROUSEL_SCHEMA: ComponentPropDefinition[] = [
  { key: "scope", label: "Clientes que se muestran (scope)", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
];

const SIMPLE_TITLE_SUBTITLE_IMAGES_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", required: true, defaultValue: "" },
  { key: "images", label: "Imágenes", type: "stringList", required: true, defaultValue: [] },
];

const PRESENTACION_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", defaultValue: "" },
  { key: "imgBottom", label: "Imagen inferior", type: "text", required: true, defaultValue: "" },
];

const IMG_TEXT_SCHEMA: ComponentPropDefinition[] = [
  { key: "imgCabecera", label: "Imagen de cabecera", type: "text", required: true, defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", defaultValue: "" },
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", defaultValue: "" },
];

const HERO2_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "stringList", required: true, defaultValue: [] },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", required: true, defaultValue: "" },
  { key: "imgBottom", label: "Imagen inferior", type: "text", required: true, defaultValue: "" },
];

const CLIENTS_MURAL_SCHEMA: ComponentPropDefinition[] = [
  { key: "scope", label: "Clientes que se muestran (scope)", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "stringList", required: true, defaultValue: [] },
];

const PRESENTACION2_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", defaultValue: "" },
  { key: "images", label: "Imágenes", type: "stringList", required: true, defaultValue: [] },
  { key: "bottomText", label: "Texto inferior", type: "text", defaultValue: "" },
];

const CAROUSEL_PERCEPTIONS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", defaultValue: "" },
  { key: "listIds", label: "Ids de los testimonios", type: "json", required: true, defaultValue: [] },
];

const SIDE_IMG_TEXT_SCHEMA: ComponentPropDefinition[] = [
  { key: "image", label: "Imagen", type: "text", required: true, defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", defaultValue: "" },
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "plagma", label: "Texto bajo el título (pragma)", type: "text", defaultValue: "" },
];

const SIDE_LEFT_IMG_TEXT_SCHEMA: ComponentPropDefinition[] = [
  { key: "image", label: "Imagen", type: "text", required: true, defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", defaultValue: "" },
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "json", required: true, defaultValue: "" },
  { key: "paragraphs", label: "Párrafos", type: "json", defaultValue: "" },
  { key: "plagma", label: "Texto bajo el título (pragma)", type: "text", defaultValue: "" },
];

const SIDE_TEXT_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", required: true, defaultValue: "" },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const SIMPLE_TESTIMONIO_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "id_testimonio", label: "Id del testimonio", type: "number", required: true, defaultValue: 1 },
];

const CLIENT_PERCEPTION_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "items", label: "Elementos", type: "json", defaultValue: [] },
  { key: "list", label: "Lista", type: "json", defaultValue: [] },
  { key: "secondtitle", label: "Segundo título", type: "text", defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", defaultValue: "" },
  { key: "id_testimonio", label: "Id del testimonio", type: "number", defaultValue: 1 },
  { key: "downtext", label: "Texto inferior", type: "text", defaultValue: "" },
  { key: "supertitle", label: "Antetítulo", type: "text", defaultValue: "" },
  { key: "image", label: "Imagen", type: "text", defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", defaultValue: "" },
  { key: "secondsupertitle", label: "Segundo antetítulo", type: "text", defaultValue: "" },
  { key: "tabla", label: "Tabla", type: "json", required: true, defaultValue: [] },
];

const CARACTERISTICAS_SCHEMA: ComponentPropDefinition[] = [
  { key: "data", label: "Datos", type: "json", required: true, defaultValue: [] },
];

const OBSTACULOS_SCHEMA: ComponentPropDefinition[] = [
  { key: "imgBackground", label: "Imagen de fondo", type: "text", defaultValue: "" },
  { key: "image", label: "Imagen", type: "text", defaultValue: "" },
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "tabletitle", label: "Título de la tabla", type: "text", defaultValue: "" },
  { key: "table", label: "Tabla", type: "json", required: true, defaultValue: [] },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "stringList", required: true, defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", defaultValue: "" },
  { key: "background", label: "Fondo", type: "text", defaultValue: "" },
  { key: "backgroundtable", label: "Fondo de la tabla", type: "text", defaultValue: "" },
];

const RESUMEN_SCHEMA: ComponentPropDefinition[] = [
  { key: "imgCabecera", label: "Imagen de cabecera", type: "text", required: true, defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", required: true, defaultValue: "" },
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "titlelist", label: "Título de la lista", type: "text", required: true, defaultValue: "" },
  { key: "list", label: "Lista", type: "json", required: true, defaultValue: [] },
  { key: "cta", label: "Llamada a la acción (CTA)", type: "json", required: true, defaultValue: {} },
];

const RAZONES_SCHEMA: ComponentPropDefinition[] = [
  { key: "imgCabecera", label: "Imagen de cabecera", type: "text", required: true, defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", required: true, defaultValue: "" },
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "titleList", label: "Título de la lista", type: "text", required: true, defaultValue: "" },
  { key: "list", label: "Lista", type: "json", required: true, defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const APORTACIONES_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "aportaciones", label: "Aportaciones", type: "json", required: true, defaultValue: [] },
];

const APORTACIONES2_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "aportaciones", label: "Aportaciones", type: "json", required: true, defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const REGALO_SCHEMA: ComponentPropDefinition[] = [
  { key: "image", label: "Imagen", type: "text", required: true, defaultValue: "" },
  { key: "imageBackground", label: "Imagen de fondo", type: "text", required: true, defaultValue: "" },
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "titleSection", label: "Título de la sección", type: "text", required: true, defaultValue: "" },
  { key: "claimSection", label: "Frase principal de la sección (claim)", type: "text", required: true, defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", required: true, defaultValue: "" },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const SERVICIOS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "basicTitle", label: "Título de los servicios básicos", type: "text", required: true, defaultValue: "" },
  { key: "extraTitle", label: "Título de los servicios extra", type: "text", required: true, defaultValue: "" },
  { key: "basicServices", label: "Servicios básicos", type: "json", required: true, defaultValue: [] },
  { key: "extraServices", label: "Servicios extra", type: "json", required: true, defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const VENTAJAS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "highlightText", label: "Texto resaltado", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "items", label: "Elementos", type: "json", required: true, defaultValue: [] },
  { key: "background", label: "Fondo", type: "text", defaultValue: "white" },
];

const ETAPAS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "etapas", label: "Etapas", type: "json", required: true, defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const CLAVES_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claves", label: "Claves", type: "json", required: true, defaultValue: [] },
  { key: "showDividers", label: "Mostrar separadores", type: "boolean", defaultValue: false },
];

const PORCENTAJES_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", required: true, defaultValue: "" },
  { key: "datos", label: "Datos", type: "json", required: true, defaultValue: [] },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", required: true, defaultValue: "" },
];

const OPCIONES_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "highlightedText", label: "Texto resaltado", type: "text", defaultValue: "" },
  { key: "intro", label: "Introducción", type: "text", defaultValue: "" },
  { key: "leftTitle", label: "Título de la columna izquierda", type: "text", required: true, defaultValue: "" },
  { key: "leftItems", label: "Elementos de la columna izquierda", type: "json", required: true, defaultValue: [] },
  { key: "rightTitle", label: "Título de la columna derecha", type: "text", required: true, defaultValue: "" },
  { key: "rightItems", label: "Elementos de la columna derecha", type: "json", required: true, defaultValue: [] },
  { key: "paragraphs", label: "Párrafos", type: "stringList", defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", defaultValue: "" },
  { key: "imgBackground", label: "Imagen de fondo", type: "text", defaultValue: "" },
];

const ESTUDIO_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "stringList", required: true, defaultValue: [] },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", required: true, defaultValue: "" },
  { key: "datos", label: "Datos", type: "json", required: true, defaultValue: [] },
];

const PASOS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", required: true, defaultValue: "" },
  { key: "pasos", label: "Pasos", type: "json", required: true, defaultValue: [] },
];

const DESGRANE_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "text", required: true, defaultValue: "" },
  { key: "listTitle", label: "Título de la lista", type: "text", required: true, defaultValue: "" },
  { key: "list", label: "Lista", type: "json", required: true, defaultValue: [] },
];

const NECESIDADES_SCHEMA: ComponentPropDefinition[] = [
  { key: "imgBackground", label: "Imagen de fondo", type: "text", required: true, defaultValue: "" },
  { key: "image", label: "Imagen", type: "text", required: true, defaultValue: "" },
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", required: true, defaultValue: "" },
  { key: "titlelist", label: "Título de la lista", type: "text", required: true, defaultValue: "" },
  { key: "list", label: "Lista", type: "stringList", defaultValue: [] },
  { key: "claim", label: "Frase principal (claim)", type: "text", defaultValue: "" },
];

const MULTIPLE_ETAPAS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "subtitle", label: "Subtítulo", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "selectorTitle", label: "Título del selector", type: "text", defaultValue: "" },
  { key: "options", label: "Opciones", type: "json", required: true, defaultValue: [] },
];

const LIST_HISTORIA_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "stringList", defaultValue: [] },
  { key: "titlelist", label: "Título de la lista", type: "text", defaultValue: "" },
  { key: "list", label: "Lista", type: "json", defaultValue: [] },
  { key: "image", label: "Imagen", type: "text", defaultValue: "" },
  { key: "pragma", label: "Texto bajo el título (pragma)", type: "stringList", defaultValue: [] },
  { key: "listStyle", label: "Estilo de la lista", type: "text", defaultValue: "numbered" },
  { key: "compact", label: "Compacta", type: "boolean", defaultValue: false },
];

const LIST_COLUMNS_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", defaultValue: "" },
  { key: "list", label: "Lista", type: "json", required: true, defaultValue: [] },
  { key: "image", label: "Imagen", type: "text", required: true, defaultValue: "" },
];

const HISTORIA_TEXT_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "stringList", required: true, defaultValue: [] },
  { key: "buttonText", label: "Texto del botón", type: "text", defaultValue: "" },
  { key: "image", label: "Imagen", type: "text", defaultValue: "" },
];

const HISTORIA_CLIENTE_SCHEMA: ComponentPropDefinition[] = [
  { key: "claim", label: "Frase principal (claim)", type: "stringList", required: true, defaultValue: [] },
  { key: "id_testimonio", label: "Id del testimonio", type: "number", required: true, defaultValue: 1 },
];

const DESCARGA_INFORME_SCHEMA: ComponentPropDefinition[] = [
  { key: "title", label: "Título", type: "text", required: true, defaultValue: "" },
  { key: "claim", label: "Frase principal (claim)", type: "text", required: true, defaultValue: "" },
  { key: "buttonText", label: "Texto del botón", type: "text", required: true, defaultValue: "" },
];

const COMPONENT_SCHEMAS: Record<string, ComponentPropDefinition[]> = {
  HeroSection: HERO_SCHEMA,
  HeroSection2: HERO2_SCHEMA,
  ClientCarouselWrapper: CLIENT_CAROUSEL_SCHEMA,
  TextSection: TEXT_SECTION_SCHEMA,
  VideoSection: VIDEO_SCHEMA,
  FaqSection: FAQ_SCHEMA,
  QuestionsSection: QUESTIONS_SCHEMA,
  ClientPerceptionSection: CLIENT_PERCEPTION_SCHEMA,
  CaracteristicasIncorporadas: CARACTERISTICAS_SCHEMA,
  ObstaculosYSolucionesSection: OBSTACULOS_SCHEMA,
  MovilPortalSection: SIMPLE_TITLE_SUBTITLE_IMAGES_SCHEMA,
  CertificacionesSection: SIMPLE_TITLE_SUBTITLE_IMAGES_SCHEMA,
  ResumenSection: RESUMEN_SCHEMA,
  PresentacionSection: PRESENTACION_SCHEMA,
  ImgTextSection: IMG_TEXT_SCHEMA,
  ClientsMuralSection: CLIENTS_MURAL_SCHEMA,
  PresentacionSection2: PRESENTACION2_SCHEMA,
  CarouselPerceptionsSection: CAROUSEL_PERCEPTIONS_SCHEMA,
  RazonesSection: RAZONES_SCHEMA,
  SideImgTextSection: SIDE_IMG_TEXT_SCHEMA,
  SideLeftImgTextSection: SIDE_LEFT_IMG_TEXT_SCHEMA,
  AportacionesSection: APORTACIONES_SCHEMA,
  RegaloSection: REGALO_SCHEMA,
  ServiciosSection: SERVICIOS_SCHEMA,
  VentajasSection: VENTAJAS_SCHEMA,
  EtapasSection: ETAPAS_SCHEMA,
  ClavesSection: CLAVES_SCHEMA,
  PorcentajesSection: PORCENTAJES_SCHEMA,
  SideTextSection: SIDE_TEXT_SCHEMA,
  OpcionesSeleccionesSection: OPCIONES_SCHEMA,
  EstudioSection: ESTUDIO_SCHEMA,
  PasosSection: PASOS_SCHEMA,
  DesgraneSection: DESGRANE_SCHEMA,
  SimpleClientPerceptionSection: SIMPLE_TESTIMONIO_SCHEMA,
  NecesidadesSection: NECESIDADES_SCHEMA,
  AportacionesSection2: APORTACIONES2_SCHEMA,
  MultipleEtapasSection: MULTIPLE_ETAPAS_SCHEMA,
  ListHistoriaSection: LIST_HISTORIA_SCHEMA,
  ListColumnsSection: LIST_COLUMNS_SCHEMA,
  HistoriaTextSection: HISTORIA_TEXT_SCHEMA,
  HistoriaClienteSection: HISTORIA_CLIENTE_SCHEMA,
  DescargaInformeSection: DESCARGA_INFORME_SCHEMA,
};

function buildPreviewImage(label: string): string {
  const safeLabel = label.length > 26 ? `${label.slice(0, 23)}...` : label;
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='#e2e8f0'/>
          <stop offset='100%' stop-color='#cbd5e1'/>
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(#g)'/>
      <rect x='32' y='32' width='736' height='386' rx='20' fill='#ffffff' fill-opacity='0.72'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#334155' font-size='34' font-family='Arial, sans-serif'>${safeLabel}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Biblioteca base reutilizable para contenidos que renderiza LandingBuilder en store.
const LANDING_COMPONENT_LIBRARY_BASE: ComponentLibraryItem[] = [
  { type: "HeroSection", label: "Cabecera (Hero)", image: "/previews/heroSection.png" },
  { type: "HeroSection2", label: "Cabecera 2 (Hero 2)", image: "/previews/heroSection2.png" },
  { type: "ClientCarouselWrapper", label: "Carrusel de clientes", image: "/previews/clientCarouselWrapper.png" },
  { type: "TextSection", label: "Bloque de texto" , image: "/previews/textSection.png"},
  { type: "VideoSection", label: "Vídeo" , image: "/previews/videoSection.png" },
  { type: "ClientPerceptionSection", label: "Percepción cliente", image: "/previews/clientPerceptionSection.png" },
  { type: "CarouselPerceptionsSection", label: "Carrusel percepciones", image: "/previews/carouselPerceptionsSection.png" },
  { type: "SimpleClientPerceptionSection", label: "Percepción simple" , image: "/previews/simpleClientPerceptionSection.png" },
  { type: "CaracteristicasIncorporadas", label: "Características incorporadas", image: "/previews/caracteristicasIncorporadas.png" },
  { type: "ObstaculosYSolucionesSection", label: "Obstáculos y soluciones",  image: "/previews/obstaculosYSolucionesSection.png" },
  { type: "MovilPortalSection", label: "Sección móvil" , image: "/previews/movilPortalSection.png" },
  { type: "CertificacionesSection", label: "Certificaciones" , image: "/previews/certificacionesSection.png" },
  { type: "ResumenSection", label: "Resumen"  , image: "/previews/resumenSection.png" },
  { type: "PresentacionSection", label: "Presentación"  , image: "/previews/presentacionSection.png" },
  { type: "PresentacionSection2", label: "Presentación 2" , image: "/previews/presentacionSection2.png" },
  { type: "ImgTextSection", label: "Imagen + texto"   , image: "/previews/imgTextSection.png" },
  { type: "SideImgTextSection", label: "Imagen lateral derecha" , image: "/previews/sideImgTextSection.png" },
  { type: "SideLeftImgTextSection", label: "Imagen lateral izquierda"   , image: "/previews/sideLeftImgTextSection.png" },
  { type: "SideTextSection", label: "Texto lateral"  , image: "/previews/sideTextSection.png" },
  { type: "RazonesSection", label: "Razones"    , image: "/previews/razonesSection.png" },
  { type: "AportacionesSection", label: "Aportaciones"  , image: "/previews/aportacionesSection.png" },
  { type: "AportacionesSection2", label: "Aportaciones 2", image: "/previews/aportacionesSection2.png" },
  { type: "RegaloSection", label: "Regalo"  , image: "/previews/regaloSection.png" },
  { type: "ServiciosSection", label: "Servicios" , image: "/previews/serviciosSection.png" },
  { type: "VentajasSection", label: "Ventajas" , image: "/previews/ventajasSection.png" },
  { type: "EtapasSection", label: "Etapas" , image: "/previews/etapasSection.png" },
  { type: "MultipleEtapasSection", label: "Múltiples etapas", image: "/previews/multipleEtapasSection.png" },
  { type: "QuestionsSection", label: "Preguntas", image: "/previews/questionsSection.png" },
  { type: "ClavesSection", label: "Claves", image: "/previews/clavesSection.png" },
  { type: "PorcentajesSection", label: "Porcentajes" , image: "/previews/porcentajesSection.png" },
  { type: "OpcionesSeleccionesSection", label: "Opciones / selecciones" , image: "/previews/opcionesSeleccionesSection.png" },
  { type: "EstudioSection", label: "Estudio"  , image: "/previews/estudioSection.png" },
  { type: "PasosSection", label: "Pasos"  , image: "/previews/pasosSection.png" },
  { type: "DesgraneSection", label: "Desgrane", image: "/previews/desgraneSection.png" },
  { type: "NecesidadesSection", label: "Necesidades",  image: "/previews/necesidadesSection.png" },
  { type: "ListHistoriaSection", label: "Lista historia"  , image: "/previews/listHistoriaSection.png" },
  { type: "ListColumnsSection", label: "Lista columnas"  , image: "/previews/listColumnsSection.png" },
  { type: "HistoriaTextSection", label: "Texto historia" , image: "/previews/historiaTextSection.png" },
  { type: "HistoriaClienteSection", label: "Historia cliente" , image: "/previews/historiaClienteSection.png" },
  { type: "ClientsMuralSection", label: "Mural clientes" , image: "/previews/clientsMuralSection.png" },
  { type: "DescargaInformeSection", label: "Descarga informe" , image: "/previews/descargaInformeSection.png" },
  { type: "FaqSection", label: "FAQ" , image: "/previews/faqSection.png" },
];

export const LANDING_COMPONENT_LIBRARY: ComponentLibraryItem[] = LANDING_COMPONENT_LIBRARY_BASE.map((item) => ({
  ...item,
  description: item.description ?? "Bloque que la web pinta en la landing",
  image: item.image ?? buildPreviewImage(item.label),
  propsSchema: item.propsSchema ?? COMPONENT_SCHEMAS[item.type],
  defaultData:
    item.defaultData ??
    Object.fromEntries(
      (item.propsSchema ?? COMPONENT_SCHEMAS[item.type] ?? []).map((prop) => [
        prop.key,
        prop.defaultValue ?? (prop.type === "boolean" ? false : prop.type === "number" ? 0 : prop.type === "json" ? {} : ""),
      ])
    ),
}));
