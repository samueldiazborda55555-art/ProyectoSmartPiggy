import { useEffect, useState } from "react";

import { useSesion } from "@/hooks/useSesion";
import { escucharMetas } from "@/servicios/servicioMetas";
import type { Meta } from "@/tipos/meta";

const SIN_METAS: Meta[] = [];

export function useMetas() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const uid = usuario?.uid;
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<{
    uid: string;
    intento: number;
    metas: Meta[];
    error: string | null;
  }>();

  useEffect(() => {
    if (!uid) return;

    return escucharMetas(
      uid,
      (metas) => setResultado({ uid, intento, metas, error: null }),
      (fallo) => {
        console.error("Error al cargar metas:", fallo);
        setResultado({
          uid,
          intento,
          metas: SIN_METAS,
          error: typeof fallo === "object" && fallo !== null &&
            "code" in fallo && fallo.code === "permission-denied"
            ? "Firebase denegó el acceso a tus metas. Revisa los permisos de tu cuenta."
            : "No pudimos cargar tus metas. Inténtalo nuevamente.",
        });
      },
    );
  }, [uid, intento]);

  const actual = resultado && resultado.uid === uid && resultado.intento === intento
    ? resultado
    : undefined;

  return {
    uid,
    metas: actual?.metas ?? SIN_METAS,
    cargando: cargandoSesion || (!!uid && !actual),
    error: actual?.error ?? null,
    reintentar: () => setIntento((anterior) => anterior + 1),
  };
}
