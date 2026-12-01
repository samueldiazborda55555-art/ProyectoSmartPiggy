// src/hooks/useSesion.ts
import type { User } from "firebase/auth";
import { useEffect, useState } from "react";

import { escucharSesion } from "@/servicios/servicioAutenticacion";

export function useSesion() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // escucharSesion devuelve la función para dejar de escuchar
    return escucharSesion((u) => {
      setUsuario(u);
      setCargando(false);
    });
  }, []);

  return { usuario, cargando };
}