// src/servicios/almacenLocal.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

// Todo lo que la app guarde en el teléfono usa este prefijo.
// Es el mismo que usa Sara en sus claves.
export const PREFIJO_LOCAL = "@smartpiggy/";

// Borra solo las claves de la app. No toca las de Firebase.
export async function limpiarDatosLocales() {
  const claves = await AsyncStorage.getAllKeys();
  const propias = claves.filter((clave) => clave.startsWith(PREFIJO_LOCAL));
  if (propias.length > 0) {
    await AsyncStorage.multiRemove(propias);
  }
}