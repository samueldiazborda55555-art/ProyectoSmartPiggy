// src/servicios/servicioPerfil.ts
import { updateProfile } from "firebase/auth";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";

import { auth, db } from "./firebase";

export type PerfilUsuario = {
  nombre: string;
  correo: string;
  telefono: string;
  fechaNacimiento: string;
  fotoUrl?: string;
};

// LEER una vez
export async function obtenerPerfil(idUsuario: string) {
  const resultado = await getDoc(doc(db, "usuarios", idUsuario));
  return resultado.exists() ? (resultado.data() as PerfilUsuario) : null;
}

// ESCUCHAR en vivo: cada vez que el documento cambia, llama a "alCambiar".
// Devuelve la función para dejar de escuchar.
export function escucharPerfil(
  idUsuario: string,
  alCambiar: (perfil: PerfilUsuario | null) => void
) {
  return onSnapshot(
    doc(db, "usuarios", idUsuario),
    (resultado) =>
      alCambiar(resultado.exists() ? (resultado.data() as PerfilUsuario) : null),
    // Si Firestore da error (por ejemplo permisos al cerrar sesión), no se rompe la app
    () => alCambiar(null)
  );
}

// ACTUALIZAR: solo nombre y teléfono. El correo queda de solo lectura.
export async function actualizarPerfil(datos: {
  nombre?: string;
  telefono?: string;
}) {
  const usuario = auth.currentUser;
  if (!usuario) throw new Error("No hay sesión iniciada");

  // 1. Firestore
  await updateDoc(doc(db, "usuarios", usuario.uid), datos);

  // 2. Perfil interno de Firebase Auth (solo si cambió el nombre)
  if (datos.nombre) {
    await updateProfile(usuario, { displayName: datos.nombre });
  }
}