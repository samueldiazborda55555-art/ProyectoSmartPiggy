import { movimientosEjemplo } from "@/datos-falsos-backend/movimientos";
import type { Movimiento } from "@/tipos/movimiento";
import { useCargaDatos } from "./useCargaDatos";

export const MOSTRAR_DATOS_DE_EJEMPLO = true;

const LISTA_VACIA: Movimiento[] = [];

async function cargarMovimientos(): Promise<Movimiento[]> {
  // Karen reemplazará el origen por el servicio real.
  return MOSTRAR_DATOS_DE_EJEMPLO
    ? movimientosEjemplo
    : LISTA_VACIA;
}

export function useMovimientos() {
  const {
    datos,
    cargando,
    error,
    reintentar,
  } = useCargaDatos(cargarMovimientos);

  return {
    movimientos: datos ?? LISTA_VACIA,
    cargando,
    error,
    reintentar,
  };
}