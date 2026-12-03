import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { escucharSesion } from "@/servicios/servicioAutenticacion";
import { escucharMovimientos } from "@/servicios/servicioMovimientos";
import type { Movimiento } from "@/tipos/movimiento";

// Se conserva la exportación para los archivos que puedan importarla.
// Este hook ahora consulta los datos reales.
export const MOSTRAR_DATOS_DE_EJEMPLO = false;

export function useMovimientos() {
  const [movimientos, setMovimientos] =
    useState<Movimiento[]>([]);

  const [idUsuario, setIdUsuario] =
    useState<string | null>(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  const reintentar = useCallback(() => {
    setError(null);
    setCargando(true);
    setIntento((actual) => actual + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    let version = 0;
    let cancelarMovimientos: (() => void) | undefined;

    setCargando(true);
    setError(null);

    const cancelarSesion = escucharSesion((usuario) => {
      if (!activo) return;

      const versionActual = ++version;

      cancelarMovimientos?.();
      cancelarMovimientos = undefined;

      // Evita mostrar datos de una sesión anterior.
      setMovimientos([]);
      setIdUsuario(usuario?.uid ?? null);
      setError(null);

      if (!usuario) {
        setCargando(false);
        return;
      }

      setCargando(true);

      try {
        cancelarMovimientos = escucharMovimientos(
          usuario.uid,
          (datos) => {
            if (
              !activo ||
              versionActual !== version
            ) {
              return;
            }

            setMovimientos(datos);
            setError(null);
            setCargando(false);
          },
          (fallo) => {
            if (
              !activo ||
              versionActual !== version
            ) {
              return;
            }

            console.error(
              "Error al escuchar movimientos:",
              fallo.code,
              fallo.message
            );

            setError(
              "No pudimos cargar tus movimientos. Inténtalo nuevamente."
            );
            setCargando(false);
          }
        );
      } catch (fallo) {
        if (
          !activo ||
          versionActual !== version
        ) {
          return;
        }

        console.error(
          "Error al iniciar la consulta de movimientos:",
          fallo
        );

        setError(
          "No pudimos cargar tus movimientos. Inténtalo nuevamente."
        );
        setCargando(false);
      }
    });

    return () => {
      activo = false;
      version += 1;

      cancelarMovimientos?.();
      cancelarSesion();
    };
  }, [intento]);

  return {
    movimientos,
    idUsuario,
    cargando,
    error,
    reintentar,
  };
}