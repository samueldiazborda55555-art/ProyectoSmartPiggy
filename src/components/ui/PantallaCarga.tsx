import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colores } from "@/constants/colores";

type Props = {
  mensaje?: string;
};

export default function PantallaCarga({
  mensaje = "Cargando...",
}: Props) {
  return (
    <View
      style={styles.contenedor}
      accessibilityRole="progressbar"
      accessibilityLabel={mensaje}
    >
      <Image
        source={require("../../../assets/images/logo-smartpiggy.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <ActivityIndicator
        size="large"
        color={colores.acento}
      />

      <Text
        style={styles.mensaje}
        accessibilityLiveRegion="polite"
      >
        {mensaje}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    minHeight: 220,
    backgroundColor: colores.fondoClaro,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  mensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
    color: colores.textoEtiqueta,
    textAlign: "center",
    marginTop: 16,
  },
});