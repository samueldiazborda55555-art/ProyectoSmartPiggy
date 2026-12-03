import { router, usePathname } from "expo-router";

// Abre el calendario dentro de la pestaña actual.
// mes utiliza valores de 0 a 11: enero = 0, diciembre = 11.
export function useAbrirCalendario() {
  const ruta = usePathname();

  return (anio?: number, mes?: number) => {
    const base = ruta.includes("/Analisis")
      ? "/Pestanas/Analisis"
      : ruta.includes("/Movimientos")
        ? "/Pestanas/Movimientos"
        : "/Pestanas/Categorias";

    const fechaValida =
      anio !== undefined &&
      mes !== undefined &&
      Number.isInteger(anio) &&
      Number.isInteger(mes) &&
      anio >= 1 &&
      mes >= 0 &&
      mes <= 11;

    const parametros = fechaValida
      ? `?anio=${anio}&mes=${mes}`
      : "";

    router.push(
      `${base}/Calendario${parametros}` as any
    );
  };
}