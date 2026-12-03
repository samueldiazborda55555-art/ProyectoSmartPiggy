import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "@/constants/colores";

const LOGO = require("../../assets/images/piggypremium.png");

export default function BienvenidaPremium() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.pantalla}>
      <View
        pointerEvents="none"
        style={styles.decoracionSuperior}
      />

      <View
        pointerEvents="none"
        style={styles.decoracionInferior}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.contenido,
          {
            paddingTop: insets.top + 40,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.identidad}>
          <Image
            source={LOGO}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Logo SmartPiggy"
          />

          <Text style={styles.marca}>
            piggy
            <Text style={styles.marcaVerde}>
              Premium
            </Text>
          </Text>
        </View>

        <View style={styles.circuloCheck}>
          <Ionicons
            name="checkmark"
            size={58}
            color={colores.textoClaro}
          />
        </View>

        <Text style={styles.titulo}>
          {"¡Bienvenido a Piggy\nPremium!"}
        </Text>

        <Text style={styles.descripcion}>
          {"Ya puedes disfrutar de todas\nlas herramientas avanzadas"}
        </Text>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(
              insets.bottom + 20,
              28
            ),
          },
        ]}
      >
        <Pressable
          onPress={() =>
            router.replace("/Pestanas/Inicio")
          }
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.boton,
            pressed && styles.presionado,
          ]}
        >
          <Text style={styles.textoBoton}>
            Ir a inicio
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondoClaro,
    overflow: "hidden",
  },
  decoracionSuperior: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    top: -100,
    right: -90,
    backgroundColor: "#E3F3EB",
  },
  decoracionInferior: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    left: -140,
    bottom: 110,
    backgroundColor: colores.hojaClara,
  },
  scroll: {
    flex: 1,
  },
  contenido: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingBottom: 32,
  },
  identidad: {
    alignItems: "center",
    marginBottom: 32,
  },
  logo: {
    width: 150,
    height: 150,
  },
  marca: {
    fontFamily: "Poppins_700Bold",
    fontSize: 27,
    color: colores.textoEtiqueta,
    textAlign: "center",
    marginTop: 6,
  },
  marcaVerde: {
    color: colores.acento,
  },
  circuloCheck: {
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: "#0D7D49",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 24,
    lineHeight: 34,
    color: colores.textoPrincipal,
    textAlign: "center",
    marginBottom: 24,
  },
  descripcion: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    lineHeight: 23,
    color: colores.textoEtiqueta,
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: 28,
    paddingTop: 16,
  },
  boton: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    minHeight: 54,
    borderRadius: 28,
    backgroundColor: "#0D7D49",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoClaro,
  },
  presionado: {
    opacity: 0.75,
  },
});