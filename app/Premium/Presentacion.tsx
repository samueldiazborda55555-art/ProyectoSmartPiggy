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

export default function PresentacionPremium() {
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

      <Pressable
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace("/Premium/Chat");
          }
        }}
        style={[
          styles.volver,
          { top: insets.top + 16 },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <Ionicons
          name="arrow-back"
          size={23}
          color={colores.textoEtiqueta}
        />
      </Pressable>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.contenido,
          { paddingTop: insets.top + 80 },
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

        <Text style={styles.titulo}>
          {"Desbloquea\nherramientas avanzadas\npara controlar mejor tus\nfinanzas."}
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
            router.push("/Premium/Beneficios")
          }
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.boton,
            pressed && styles.presionado,
          ]}
        >
          <Text style={styles.textoBoton}>
            Ver más
          </Text>

          <View style={styles.circuloFlecha}>
            <Ionicons
              name="arrow-forward"
              size={19}
              color={colores.acento}
            />
          </View>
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
  volver: {
    position: "absolute",
    left: 20,
    zIndex: 1,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colores.hojaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  contenido: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingBottom: 36,
  },
  identidad: {
    alignItems: "center",
    marginBottom: 38,
  },
  logo: {
    width: 170,
    height: 170,
  },
  marca: {
    fontFamily: "Poppins_700Bold",
    fontSize: 28,
    color: colores.textoEtiqueta,
    textAlign: "center",
    marginTop: 6,
  },
  marcaVerde: {
    color: colores.acento,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 23,
    lineHeight: 34,
    color: colores.textoPrincipal,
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoClaro,
  },
  circuloFlecha: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colores.fondoClaro,
    alignItems: "center",
    justifyContent: "center",
  },
  presionado: {
    opacity: 0.75,
  },
});