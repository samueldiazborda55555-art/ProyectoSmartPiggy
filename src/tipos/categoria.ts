// Puede ser un ID del catálogo o uno generado por Firestore.
export type CategoriaId = string;

export interface Categoria {
  id: CategoriaId;
  nombre: string;
  icono: string;
}