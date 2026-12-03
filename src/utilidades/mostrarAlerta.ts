// src/utilidades/mostrarAlerta.ts
import { Alert, Platform } from "react-native";

export function mostrarAlerta(titulo: string, mensaje?: string) {
  if (Platform.OS === "web") {
    window.alert(mensaje ? `${titulo}\n\n${mensaje}` : titulo);
  } else {
    Alert.alert(titulo, mensaje);
  }
}