// src/servicios/servicioPerfil.ts
import { updateProfile } from "firebase/auth";
import {
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";

export type PerfilUsuario = {
  nombre: string;
  correo: string;
  telefono: string;
  fechaNacimiento: string;
  fotoUrl?: string;
};

// LEER una vez.
export async function obtenerPerfil(
  idUsuario: string
): Promise<PerfilUsuario | null> {
  const resultado = await getDoc(
    doc(db, "usuarios", idUsuario)
  );

  return resultado.exists()
    ? (resultado.data() as PerfilUsuario)
    : null;
}

// ESCUCHAR en vivo.
// Devuelve la función para dejar de escuchar.
//
// alError es opcional para mantener compatibles
// las pantallas que solo pasan los dos primeros parámetros.
export function escucharPerfil(
  idUsuario: string,
  alCambiar: (perfil: PerfilUsuario | null) => void,
  alError?: (error: Error) => void
) {
  return onSnapshot(
    doc(db, "usuarios", idUsuario),
    (resultado) => {
      alCambiar(
        resultado.exists()
          ? (resultado.data() as PerfilUsuario)
          : null
      );
    },
    (error) => {
      if (alError) {
        alError(error);
      } else {
        alCambiar(null);
      }
    }
  );
}

// ACTUALIZAR: solo nombre y teléfono.
// El correo queda de solo lectura.
export async function actualizarPerfil(datos: {
  nombre?: string;
  telefono?: string;
}) {
  const usuario = auth.currentUser;

  if (!usuario) {
    throw new Error("No hay sesión iniciada");
  }

  // 1. Actualizar el documento de Firestore.
  await updateDoc(
    doc(db, "usuarios", usuario.uid),
    datos
  );

  // 2. Actualizar el nombre en Firebase Authentication.
  if (datos.nombre) {
    await updateProfile(usuario, {
      displayName: datos.nombre,
    });
  }
}