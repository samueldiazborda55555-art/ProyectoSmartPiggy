import { useCallback, useEffect, useRef, useState } from "react";

export function useCargaDatos<T>(
  cargar: () => Promise<T>
) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const montado = useRef(false);
  const solicitud = useRef(0);

  const reintentar = useCallback(async () => {
    const numeroSolicitud = ++solicitud.current;

    setCargando(true);
    setError(null);

    try {
      const resultado = await cargar();

      if (
        montado.current &&
        numeroSolicitud === solicitud.current
      ) {
        setDatos(resultado);
      }
    } catch {
      if (
        montado.current &&
        numeroSolicitud === solicitud.current
      ) {
        setError(
          "No se pudo obtener la información. Inténtalo nuevamente."
        );
      }
    } finally {
      if (
        montado.current &&
        numeroSolicitud === solicitud.current
      ) {
        setCargando(false);
      }
    }
  }, [cargar]);

  useEffect(() => {
    montado.current = true;
    void reintentar();

    return () => {
      montado.current = false;
      solicitud.current += 1;
    };
  }, [reintentar]);

  return {
    datos,
    cargando,
    error,
    reintentar,
  };
}