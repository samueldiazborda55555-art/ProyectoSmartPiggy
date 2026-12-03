import type { CategoriaId } from "./categoria";

export type TipoMovimiento = "ingreso" | "gasto";

export interface Movimiento {
  id: string;
  tipo: TipoMovimiento;
  fecha: string;
  monto: number;
  nombre: string;
  categoriaId: CategoriaId;
  etiqueta?: string;
  mensaje?: string;
}