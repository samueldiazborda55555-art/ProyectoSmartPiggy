import { useCallback, useEffect, useState } from "react";

import { escucharSesion } from "@/servicios/servicioAutenticacion";
import {
  escucharPerfil,
  type PerfilUsuario,
} from "@/servicios/servicioPerfil";

export function usePerfil() {
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [idUsuario, setIdUsuario] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setIntento((actual) => actual + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    let versionPerfil = 0;
    let cancelarPerfil: (() => void) | undefined;

    setCargando(true);
    setError(null);

    const cancelarSesion = escucharSesion((usuario) => {
      if (!activo) return;

      // Cancela la escucha anterior si cambia la sesión.
      const versionActual = ++versionPerfil;

      cancelarPerfil?.();
      cancelarPerfil = undefined;

      setPerfil(null);
      setError(null);
      setIdUsuario(usuario?.uid ?? null);

      if (!usuario) {
        setError("Inicia sesión para consultar tu perfil.");
        setCargando(false);
        return;
      }

      setCargando(true);

      cancelarPerfil = escucharPerfil(
        usuario.uid,
        (datos) => {
          if (!activo || versionActual !== versionPerfil) return;

          setPerfil(datos);
          setError(
            datos
              ? null
              : "No encontramos los datos de tu perfil."
          );
          setCargando(false);
        },
        () => {
          if (!activo || versionActual !== versionPerfil) return;

          setPerfil(null);
          setError(
            "No pudimos cargar tu perfil. Inténtalo nuevamente."
          );
          setCargando(false);
        }
      );
    });

    return () => {
      activo = false;
      versionPerfil += 1;
      cancelarPerfil?.();
      cancelarSesion();
    };
  }, [intento]);

  return {
    perfil,
    idUsuario,
    cargando,
    error,
    reintentar,
  };
}