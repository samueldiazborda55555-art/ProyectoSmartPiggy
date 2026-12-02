import { Ionicons } from "@expo/vector-icons";
import { useNetInfo } from "@react-native-community/netinfo";
import { StyleSheet, Text, View } from "react-native";

import { colores } from "@/constants/colores";

export default function AvisoSinConexion() {
  const { isConnected, isInternetReachable } = useNetInfo();

  // null significa que todavía se está comprobando.
  const sinConexion =
    isConnected === false || isInternetReachable === false;

  if (!sinConexion) return null;

  return (
    <View style={styles.aviso}>
      <Ionicons
        name="cloud-offline-outline"
        size={22}
        color={colores.textoEtiqueta}
      />

      <View style={styles.textos}>
        <Text
          style={styles.titulo}
          accessibilityLiveRegion="polite"
        >
          Sin conexión
        </Text>

        <Text style={styles.descripcion}>
          Algunos datos podrían no estar actualizados.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFF4D6",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  textos: {
    flex: 1,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.textoEtiqueta,
  },
  descripcion: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: colores.textoEtiqueta,
    marginTop: 2,
  },
});