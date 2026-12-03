import {
  router,
  useLocalSearchParams,
  usePathname,
} from "expo-router";

function primerValor(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

// mes: enero = 0, diciembre = 11.
export function useAbrirCalendario() {
  const ruta = usePathname();

  const parametros = useLocalSearchParams<{
    IdCategoria?: string | string[];
    idCategoria?: string | string[];
    idMeta?: string | string[];
  }>();

  return (anio?: number, mes?: number) => {
    const esAnalisis = ruta.includes("/Analisis");
    const esMovimientos = ruta.includes("/Movimientos");

    const pathname = esAnalisis
      ? "/Pestanas/Analisis/Calendario"
      : esMovimientos
        ? "/Pestanas/Movimientos/Calendario"
        : "/Pestanas/Categorias/Calendario";

    const params: Record<string, string> = {};

    if (
      anio !== undefined &&
      mes !== undefined &&
      Number.isInteger(anio) &&
      Number.isInteger(mes) &&
      anio >= 100 &&
      anio <= 9999 &&
      mes >= 0 &&
      mes <= 11
    ) {
      params.anio = String(anio);
      params.mes = String(mes);
    }

    if (!esAnalisis && !esMovimientos) {
      const idMeta = primerValor(parametros.idMeta);

      const idCategoria = primerValor(
        parametros.IdCategoria ?? parametros.idCategoria,
      );

      if (ruta.includes("/Ahorros/") && idMeta) {
        params.idMeta = idMeta;
      } else if (idCategoria) {
        params.idCategoria = idCategoria;
      }
    }

    router.push({
      pathname,
      params,
    });
  };
}