import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type FirestoreError,
  type QuerySnapshot,
  type Unsubscribe,
} from "firebase/firestore";

import { CATEGORIAS } from "../constants/categorias";
import type { CategoriaId } from "../tipos/categoria";
import type { Movimiento } from "../tipos/movimiento";
import { auth, db } from "./firebase";
import { obtenerCategoriasPropias } from "./servicioCategorias";

type DatosMovimiento = Omit<Movimiento, "id">;

const categoriasValidas = new Set<CategoriaId>([
  ...CATEGORIAS.map(({ id }) => id),
  "ingresos",
  "personalizada",
]);

function coleccionMovimientos(idUsuario: string) {
  if (
    !idUsuario?.trim() ||
    idUsuario.includes("/") ||
    auth.currentUser?.uid !== idUsuario
  ) {
    throw new Error(
      "El usuario autenticado solo puede acceder a sus movimientos.",
    );
  }

  return collection(
    db,
    "usuarios",
    idUsuario,
    "movimientos",
  );
}

function consultaMovimientos(idUsuario: string) {
  return query(
    coleccionMovimientos(idUsuario),
    orderBy("fecha", "desc"),
  );
}

function convertirMovimientos(
  resultado: QuerySnapshot,
): Movimiento[] {
  return resultado.docs.map((documento) => ({
    ...(documento.data() as DatosMovimiento),
    id: documento.id,
  }));
}

function verificarIdMovimiento(idMovimiento: string) {
  if (
    typeof idMovimiento !== "string" ||
    !idMovimiento.trim() ||
    idMovimiento.includes("/") ||
    idMovimiento === "." ||
    idMovimiento === ".." ||
    /^__.*__$/.test(idMovimiento)
  ) {
    throw new Error(
      "El identificador del movimiento no es válido.",
    );
  }
}

// Comparte las validaciones entre creación y edición.
async function prepararMovimiento(
  idUsuario: string,
  datos: DatosMovimiento,
): Promise<DatosMovimiento> {
  // Comprueba la sesión antes de validar o consultar datos.
  coleccionMovimientos(idUsuario);

  if (!datos) {
    throw new Error(
      "Los datos del movimiento son obligatorios.",
    );
  }

  const {
    nombre,
    monto,
    fecha,
    categoriaId,
    tipo,
    etiqueta,
    mensaje,
  } = datos;

  if (!Number.isFinite(monto) || monto <= 0) {
    throw new Error(
      "El monto debe ser un número finito mayor que cero.",
    );
  }

  if (typeof nombre !== "string" || !nombre.trim()) {
    throw new Error(
      "El nombre del movimiento es obligatorio.",
    );
  }

  if (tipo !== "ingreso" && tipo !== "gasto") {
    throw new Error(
      "El tipo de movimiento debe ser ingreso o gasto.",
    );
  }

  if (
    typeof categoriaId !== "string" ||
    !categoriaId.trim() ||
    categoriaId.includes("/")
  ) {
    throw new Error("Selecciona una categoría válida.");
  }

  if (!categoriasValidas.has(categoriaId)) {
    const categoriasPropias =
      await obtenerCategoriasPropias(idUsuario);

    const perteneceAlUsuario = categoriasPropias.some(
      (categoria) => categoria.id === categoriaId,
    );

    if (!perteneceAlUsuario) {
      throw new Error(
        "La categoría seleccionada no pertenece a tu cuenta.",
      );
    }
  }

  if (
    etiqueta !== undefined &&
    typeof etiqueta !== "string"
  ) {
    throw new Error("La etiqueta debe ser texto.");
  }

  if (
    mensaje !== undefined &&
    typeof mensaje !== "string"
  ) {
    throw new Error("El mensaje debe ser texto.");
  }

  const formatoISO =
    /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

  if (
    typeof fecha !== "string" ||
    !formatoISO.test(fecha)
  ) {
    throw new Error(
      "La fecha del movimiento debe usar ISO 8601 con zona horaria explícita.",
    );
  }

  const dia = fecha.slice(0, 10);
  const fechaCalendario = new Date(`${dia}T00:00:00Z`);
  const fechaMovimiento = new Date(fecha);
  const anioUTC = fechaMovimiento.getUTCFullYear();

  if (
    !Number.isFinite(fechaMovimiento.getTime()) ||
    !Number.isFinite(fechaCalendario.getTime()) ||
    fechaCalendario.toISOString().slice(0, 10) !== dia ||
    anioUTC < 0 ||
    anioUTC > 9999
  ) {
    throw new Error(
      "La fecha del movimiento no es válida.",
    );
  }

  return {
    nombre: nombre.trim(),
    monto,
    fecha: fechaMovimiento.toISOString(),
    categoriaId,
    tipo,
    ...(etiqueta === undefined
      ? {}
      : { etiqueta: etiqueta.trim() }),
    ...(mensaje === undefined
      ? {}
      : { mensaje: mensaje.trim() }),
  };
}

export async function crearMovimiento(
  idUsuario: string,
  datos: DatosMovimiento,
): Promise<Movimiento> {
  const movimiento = await prepararMovimiento(
    idUsuario,
    datos,
  );

  const referencia = await addDoc(
    coleccionMovimientos(idUsuario),
    movimiento,
  );

  return {
    ...movimiento,
    id: referencia.id,
  };
}

export async function actualizarMovimiento(
  idUsuario: string,
  idMovimiento: string,
  datos: DatosMovimiento,
): Promise<void> {
  verificarIdMovimiento(idMovimiento);

  const movimiento = await prepararMovimiento(
    idUsuario,
    datos,
  );

  // Actualiza el documento existente.
  // El tipo original (ingreso/gasto) se conserva.
  await updateDoc(
    doc(
      coleccionMovimientos(idUsuario),
      idMovimiento,
    ),
    {
      nombre: movimiento.nombre,
      monto: movimiento.monto,
      fecha: movimiento.fecha,
      categoriaId: movimiento.categoriaId,
      mensaje: movimiento.mensaje ?? deleteField(),
      etiqueta: movimiento.etiqueta ?? deleteField(),
    },
  );
}

export async function obtenerMovimientos(
  idUsuario: string,
): Promise<Movimiento[]> {
  const resultado = await getDocs(
    consultaMovimientos(idUsuario),
  );

  return convertirMovimientos(resultado);
}

export function escucharMovimientos(
  idUsuario: string,
  alCambiar: (movimientos: Movimiento[]) => void,
  alFallar: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    consultaMovimientos(idUsuario),
    (resultado) => {
      alCambiar(convertirMovimientos(resultado));
    },
    alFallar,
  );
}

export async function eliminarMovimiento(
  idUsuario: string,
  idMovimiento: string,
): Promise<void> {
  verificarIdMovimiento(idMovimiento);

  await deleteDoc(
    doc(
      coleccionMovimientos(idUsuario),
      idMovimiento,
    ),
  );
}