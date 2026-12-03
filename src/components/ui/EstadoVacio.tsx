import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { colores } from "@/constants/colores";

type Props = {
  titulo: string;
  mensaje: string;
  icono?: ComponentProps<typeof Ionicons>["name"];
  textoAccion?: string;
  onAccion?: () => void;
};

export default function EstadoVacio({
  titulo,
  mensaje,
  icono = "wallet-outline",
  textoAccion,
  onAccion,
}: Props) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.icono}>
        <Ionicons
          name={icono}
          size={28}
          color={colores.acento}
        />
      </View>

      <Text style={styles.titulo}>{titulo}</Text>

      <Text style={styles.mensaje}>{mensaje}</Text>

      {!!textoAccion && !!onAccion && (
        <Pressable
          style={({ pressed }) => [
            styles.boton,
            pressed && styles.presionado,
          ]}
          onPress={onAccion}
          accessibilityRole="button"
        >
          <Text style={styles.textoBoton}>
            {textoAccion}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 10,
  },
  icono: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colores.fondoClaro,
    alignItems: "center",
    justifyContent: "center",
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  mensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  boton: {
    marginTop: 6,
    minHeight: 44,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.textoClaro,
    textAlign: "center",
  },
  presionado: {
    opacity: 0.8,
  },
});