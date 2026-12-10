// Categoría de pack o de informe, como la dan /v1/store/categorias-packs y /v1/store/categorias-informes.
export interface CategoriaLista {
  id_categoria: number;
  description: string;
  orden: number | null;
}
