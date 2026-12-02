import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "@/constants/colores";

type NombreIcono =
  React.ComponentProps<typeof Ionicons>["name"];

const BENEFICIOS: {
  titulo: string;
  descripcion: string;
  icono: NombreIcono;
}[] = [
  {
    titulo: "Asistente financiero IA",
    descripcion:
      "Recibe recomendaciones, análisis y consejos personalizados basados en tus movimientos financieros.",
    icono: "sparkles-outline",
  },
  {
    titulo: "Presupuesto compartido",
    descripcion:
      "Comparte presupuestos, divide gastos y organiza tus finanzas con familiares o amigos.",
    icono: "people-outline",
  },
  {
    titulo: "Informes inteligentes",
    descripcion:
      "Exporta tus movimientos y reportes financieros en PDF o Excel con información detallada y organizada.",
    icono: "document-text-outline",
  },
];

export default function BeneficiosPremium() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.pantalla}>
      <View
        style={[
          styles.encabezado,
          { paddingTop: insets.top + 16 },
        ]}
      >
        <View style={styles.filaEncabezado}>
          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/Premium/Presentacion");
              }
            }}
            style={styles.volver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={colores.textoEtiqueta}
            />
          </Pressable>

          <Text style={styles.marca}>
            piggy
            <Text style={styles.marcaVerde}>
              Premium
            </Text>
          </Text>

          <View style={styles.espacioDerecho} />
        </View>
      </View>

      <View style={styles.hoja}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
        >
          {BENEFICIOS.map((beneficio) => (
            <View
              key={beneficio.titulo}
              style={styles.tarjeta}
            >
              <View style={styles.icono}>
                <Ionicons
                  name={beneficio.icono}
                  size={26}
                  color={colores.acento}
                />
              </View>

              <View style={styles.textos}>
                <Text style={styles.tituloTarjeta}>
                  {beneficio.titulo}
                </Text>

                <Text style={styles.descripcion}>
                  {beneficio.descripcion}
                </Text>
              </View>
            </View>
          ))}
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
              router.push("/Premium/Planes")
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.boton,
              pressed && styles.presionado,
            ]}
          >
            <Text style={styles.textoBoton}>
              Actualizar a Premium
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
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondoClaro,
  },
  encabezado: {
    paddingHorizontal: 20,
    paddingBottom: 64,
  },
  filaEncabezado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
  },
  volver: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colores.hojaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  marca: {
    flex: 1,
    fontFamily: "Poppins_700Bold",
    fontSize: 22,
    color: colores.textoEtiqueta,
    textAlign: "center",
  },
  marcaVerde: {
    color: colores.acento,
  },
  espacioDerecho: {
    width: 42,
  },
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    overflow: "hidden",
  },
  scroll: {
    flex: 1,
  },
  lista: {
    paddingHorizontal: 24,
    paddingTop: 36,
    paddingBottom: 24,
    gap: 16,
  },
  tarjeta: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 18,
    borderRadius: 24,
    backgroundColor: colores.fondoClaro,
  },
  icono: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#DEF2E7",
    alignItems: "center",
    justifyContent: "center",
  },
  textos: {
    flex: 1,
    minWidth: 0,
  },
  tituloTarjeta: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    lineHeight: 21,
    color: colores.textoEtiqueta,
    marginBottom: 5,
  },
  descripcion: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 20,
    color: "#687E83",
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  textoBoton: {
    flexShrink: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoClaro,
    textAlign: "center",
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