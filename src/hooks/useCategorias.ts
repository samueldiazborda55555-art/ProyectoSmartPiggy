import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { CATEGORIAS } from "@/constants/categorias";
import { useSesion } from "@/hooks/useSesion";
import {
    escucharCategorias,
    type CategoriaPropia,
} from "@/servicios/servicioCategorias";
import type { Categoria } from "@/tipos/categoria";

type Resultado = {
  uid: string;
  intento: number;
  categorias: CategoriaPropia[];
  error: string | null;
};

const SIN_CATEGORIAS: CategoriaPropia[] = [];

export function useCategorias() {
  const {
    usuario,
    cargando: cargandoSesion,
  } = useSesion();

  const uid = usuario?.uid;

  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] =
    useState<Resultado>();

  const reintentar = useCallback(() => {
    setIntento((actual) => actual + 1);
  }, []);

  useEffect(() => {
    if (!uid) return;

    let activo = true;

    const cancelar = escucharCategorias(
      uid,
      (categorias) => {
        if (!activo) return;

        setResultado({
          uid,
          intento,
          categorias,
          error: null,
        });
      },
      (fallo) => {
        if (!activo) return;

        console.error(
          "Error al cargar categorías:",
          fallo
        );

        setResultado({
          uid,
          intento,
          categorias: SIN_CATEGORIAS,
          error:
            "No pudimos cargar tus categorías. Inténtalo nuevamente.",
        });
      }
    );

    return () => {
      activo = false;
      cancelar();
    };
  }, [uid, intento]);

  const actual =
    resultado &&
    resultado.uid === uid &&
    resultado.intento === intento
      ? resultado
      : undefined;

  const categoriasPropias =
    actual?.categorias ?? SIN_CATEGORIAS;

  const categorias = useMemo<Categoria[]>(() => {
    const principales = CATEGORIAS.filter(
      (categoria) => categoria.id !== "mas"
    );

    const botonMas = CATEGORIAS.filter(
      (categoria) => categoria.id === "mas"
    );

    // Las categorías propias aparecen antes de "Más".
    return [
      ...principales,
      ...categoriasPropias,
      ...botonMas,
    ];
  }, [categoriasPropias]);

  return {
    uid,
    categorias,
    categoriasPropias,
    cargando:
      cargandoSesion || (!!uid && !actual),
    error: actual?.error ?? null,
    reintentar,
  };
}