import { useCargaDatos } from "./useCargaDatos";

type PerfilUsuario = {
  nombre: string;
  identificador: string;
};

async function cargarPerfil(): Promise<PerfilUsuario> {
  // Karen reemplazará estos datos por el perfil autenticado.
  return {
    nombre: "Sara Culma",
    identificador: "25030024",
  };
}

export function usePerfil() {
  const {
    datos,
    cargando,
    error,
    reintentar,
  } = useCargaDatos(cargarPerfil);

  return {
    perfil: datos,
    cargando,
    error,
    reintentar,
  };
}