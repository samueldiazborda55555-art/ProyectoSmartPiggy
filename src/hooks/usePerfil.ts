// src/hooks/usePerfil.ts
import { useEffect, useState } from "react";

import { escucharSesion } from "@/servicios/servicioAutenticacion";
import { escucharPerfil, type PerfilUsuario } from "@/servicios/servicioPerfil";

export function usePerfil() {
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [idUsuario, setIdUsuario] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelarPerfil: (() => void) | undefined;

    const cancelarSesion = escucharSesion((usuario) => {
      cancelarPerfil?.(); // por si cambia de usuario
      cancelarPerfil = undefined;

      if (!usuario) {
        setPerfil(null);
        setIdUsuario(null);
        setCargando(false);
        return;
      }

      setIdUsuario(usuario.uid);
      cancelarPerfil = escucharPerfil(usuario.uid, (datos) => {
        setPerfil(datos);
        setCargando(false);
      });
    });

    // Al salir se cancelan las dos suscripciones
    return () => {
      cancelarPerfil?.();
      cancelarSesion();
    };
  }, []);

  return { perfil, idUsuario, cargando };
}