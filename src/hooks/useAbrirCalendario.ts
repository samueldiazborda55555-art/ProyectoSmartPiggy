import { router, usePathname } from "expo-router";

// Abre el Calendario dentro de la misma pestaña donde está la persona,
// para que la flecha de atrás vuelva a la pantalla de origen.
export function useAbrirCalendario() {
  const ruta = usePathname();

  return (anio?: number, mes?: number) => {
    const base = ruta.includes("/Analisis")
      ? "/Pestanas/Analisis"
      : ruta.includes("/Movimientos")
        ? "/Pestanas/Movimientos"
        : "/Pestanas/Categorias";
    const params =
      anio !== undefined && mes !== undefined ? `?anio=${anio}&mes=${mes}` : "";
    router.push(`${base}/Calendario${params}` as any);
  };
}