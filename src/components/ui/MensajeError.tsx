import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colores } from "@/constants/colores";

type Props = {
  mensaje: string;
  onReintentar: () => void;
  reintentando?: boolean;
};

export default function MensajeError({
  mensaje,
  onReintentar,
  reintentando = false,
}: Props) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.icono}>
        <Ionicons
          name="alert-circle-outline"
          size={34}
          color={colores.error}
        />
      </View>

      <Text style={styles.titulo}>
        No pudimos cargar la información
      </Text>

      <Text
        style={styles.mensaje}
        accessibilityLiveRegion="polite"
      >
        {mensaje}
      </Text>

      <Pressable
        onPress={onReintentar}
        disabled={reintentando}
        accessibilityRole="button"
        accessibilityState={{
          disabled: reintentando,
          busy: reintentando,
        }}
        style={({ pressed }) => [
          styles.boton,
          (pressed || reintentando) && styles.atenuado,
        ]}
      >
        <Text style={styles.textoBoton}>
          {reintentando ? "Reintentando..." : "Reintentar"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  icono: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colores.hojaClara,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    lineHeight: 25,
    color: colores.textoEtiqueta,
    textAlign: "center",
    marginBottom: 10,
  },
  mensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: colores.textoEtiqueta,
    textAlign: "center",
    marginBottom: 24,
  },
  boton: {
    minWidth: 150,
    minHeight: 44,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 11,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.textoClaro,
  },
  atenuado: {
    opacity: 0.65,
  },
});