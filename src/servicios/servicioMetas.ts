import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  runTransaction,
} from "firebase/firestore";

import type { Aporte, Meta } from "@/tipos/meta";
import { auth, db } from "./firebase";

function coleccionMetas(uid: string) {
  if (!uid || auth.currentUser?.uid !== uid) {
    throw new Error("Debes iniciar sesión para acceder a tus metas.");
  }

  return collection(db, "usuarios", uid, "metas");
}

export function escucharMetas(
  uid: string,
  alCambiar: (metas: Meta[]) => void,
  alFallar: (error: unknown) => void,
) {
  return onSnapshot(
    coleccionMetas(uid),
    (resultado) => {
      alCambiar(
        resultado.docs.map((documento) => {
          const { nombre, icono, montoObjetivo, montoAhorrado, estado } =
            documento.data() as Omit<Meta, "id">;
          return {
            id: documento.id,
            nombre,
            icono,
            montoObjetivo,
            montoAhorrado,
            estado,
          };
        }),
      );
    },
    alFallar,
  );
}

export function escucharAportes(
  uid: string,
  idMeta: string,
  alCambiar: (aportes: Aporte[]) => void,
  alFallar: (error: unknown) => void,
) {
  const meta = doc(coleccionMetas(uid), idMeta);
  return onSnapshot(
    collection(meta, "aportes"),
    (resultado) => {
      alCambiar(
        resultado.docs.map((documento) => ({
          ...(documento.data() as Omit<Aporte, "id">),
          id: documento.id,
        })),
      );
    },
    alFallar,
  );
}

export async function agregarAporte(
  uid: string,
  idMeta: string,
  datos: Omit<Aporte, "id">,
) {
  const { fecha, monto } = datos;
  if (
    !idMeta.trim() ||
    idMeta.includes("/") ||
    idMeta === "." ||
    idMeta === ".." ||
    /^__.*__$/.test(idMeta)
  ) {
    throw new Error("Selecciona una meta válida.");
  }
  if (
    !Number.isSafeInteger(monto) ||
    monto <= 0 ||
    !Number.isFinite(Date.parse(fecha))
  ) {
    throw new Error(
      "El aporte requiere una fecha válida y un monto entero positivo.",
    );
  }

  const meta = doc(coleccionMetas(uid), idMeta);
  const aporte = doc(collection(meta, "aportes"));

  await runTransaction(db, async (transaccion) => {
    coleccionMetas(uid);
    const documento = await transaccion.get(meta);
    if (!documento.exists()) {
      throw new Error("La meta seleccionada ya no existe.");
    }

    const { montoAhorrado, cantidadAportes, estado } = documento.data();
    if (estado !== "activa") {
      throw new Error("La meta seleccionada ya no está activa.");
    }

    const total = montoAhorrado + monto;
    const cantidad = cantidadAportes + 1;
    if (
      !Number.isSafeInteger(montoAhorrado) ||
      montoAhorrado < 0 ||
      !Number.isSafeInteger(cantidadAportes) ||
      cantidadAportes < 0 ||
      !Number.isSafeInteger(total) ||
      !Number.isSafeInteger(cantidad)
    ) {
      throw new Error("El total o la cantidad de aportes no es válido.");
    }

    transaccion.set(aporte, { fecha, monto });
    transaccion.update(meta, {
      montoAhorrado: total,
      cantidadAportes: cantidad,
      ultimoAporteId: aporte.id,
    });
  });

  return { id: aporte.id, monto, fecha };
}

export async function crearMeta(
  uid: string,
  datos: {
    nombre: string;
    icono: string;
    montoObjetivo: number;
  },
): Promise<Meta> {
  if (!datos || typeof datos.nombre !== "string" || !datos.nombre.trim()) {
    throw new Error("Escribe el nombre de la meta.");
  }

  if (typeof datos.icono !== "string" || !datos.icono.trim()) {
    throw new Error("Selecciona un ícono.");
  }

  if (
    !Number.isFinite(datos.montoObjetivo) ||
    datos.montoObjetivo <= 0 ||
    !Number.isSafeInteger(Math.round(datos.montoObjetivo * 100))
  ) {
    throw new Error("El objetivo debe ser un monto válido mayor que cero.");
  }

  const nueva = {
    nombre: datos.nombre.trim(),
    icono: datos.icono.trim(),
    montoObjetivo: datos.montoObjetivo,
    montoAhorrado: 0,
    cantidadAportes: 0,
    estado: "activa" as const,
    ultimoAporteId: null,
  };

  const referencia = await addDoc(coleccionMetas(uid), nueva);

  return {
    id: referencia.id,
    ...nueva,
  };
}
