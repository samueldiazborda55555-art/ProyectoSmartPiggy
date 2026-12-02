import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "@/constants/colores";

type Metodo = "tarjeta" | "nequi" | "daviplata" | "paypal";

type NombreIcono =
  React.ComponentProps<typeof Ionicons>["name"];

const METODOS: {
  id: Metodo;
  nombre: string;
  icono: NombreIcono;
}[] = [
  {
    id: "tarjeta",
    nombre: "Tarjeta",
    icono: "card-outline",
  },
  {
    id: "nequi",
    nombre: "Nequi",
    icono: "phone-portrait-outline",
  },
  {
    id: "daviplata",
    nombre: "Daviplata",
    icono: "wallet-outline",
  },
  {
    id: "paypal",
    nombre: "PayPal",
    icono: "logo-paypal",
  },
];

export default function MetodosDePago() {
  const insets = useSafeAreaInsets();

  const { plan: parametroPlan } = useLocalSearchParams<{
    plan?: string | string[];
  }>();

  const valorPlan = Array.isArray(parametroPlan)
    ? parametroPlan[0]
    : parametroPlan;

  const plan =
    valorPlan === "mensual" || valorPlan === "anual"
      ? valorPlan
      : null;

  const [metodo, setMetodo] = useState<Metodo>("tarjeta");
  const [mensaje, setMensaje] = useState("");

  function confirmar() {
  if (!plan) {
    setMensaje("Vuelve a Planes y selecciona un plan.");
    return;
  }

  router.push({
    pathname: "/Premium/Pago",
    params: {
      plan,
      metodo,
    },
  });
}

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
                router.replace("/Premium/Planes");
              }
            }}
            style={styles.volver}
            accessibilityRole="button"
            accessibilityLabel="Volver a los planes"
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
          contentContainerStyle={styles.contenido}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.titulo}>
            Elige cómo pagar
          </Text>

          <Text style={styles.resumenPlan}>
            {plan === "anual"
              ? "Plan anual · $130.000 COP"
              : plan === "mensual"
                ? "Plan mensual · $15.000 COP"
                : "Selecciona primero un plan"}
          </Text>

          <View
            style={styles.lista}
            accessibilityRole="radiogroup"
          >
            {METODOS.map((opcion) => {
              const seleccionado = metodo === opcion.id;

              return (
                <Pressable
                  key={opcion.id}
                  onPress={() => {
                    setMetodo(opcion.id);
                    setMensaje("");
                  }}
                  accessibilityRole="radio"
                  accessibilityLabel={opcion.nombre}
                  accessibilityState={{
                    checked: seleccionado,
                  }}
                  style={({ pressed }) => [
                    styles.opcion,
                    seleccionado && styles.opcionSeleccionada,
                    pressed && styles.presionado,
                  ]}
                >
                  <View style={styles.icono}>
                    <Ionicons
                      name={opcion.icono}
                      size={23}
                      color={colores.acento}
                    />
                  </View>

                  <Text style={styles.nombreMetodo}>
                    {opcion.nombre}
                  </Text>

                  <View
                    style={[
                      styles.radio,
                      seleccionado && styles.radioSeleccionado,
                    ]}
                  >
                    {seleccionado && (
                      <View style={styles.puntoRadio} />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {!!mensaje && (
            <Text
              style={styles.mensaje}
              accessibilityLiveRegion="polite"
            >
              {mensaje}
            </Text>
          )}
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
            onPress={confirmar}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.boton,
              pressed && styles.presionado,
            ]}
          >
            <Text style={styles.textoBoton}>
              Continuar
            </Text>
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
  contenido: {
    paddingHorizontal: 24,
    paddingTop: 36,
    paddingBottom: 24,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 19,
    color: colores.textoEtiqueta,
    marginBottom: 8,
  },
  resumenPlan: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: colores.textoEtiqueta,
    marginBottom: 24,
  },
  lista: {
    gap: 16,
  },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 76,
    backgroundColor: colores.fondoClaro,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "transparent",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  opcionSeleccionada: {
    borderColor: colores.acento,
  },
  icono: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#DEF2E7",
    alignItems: "center",
    justifyContent: "center",
  },
  nombreMetodo: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.textoEtiqueta,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#8A9B9B",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSeleccionado: {
    borderColor: colores.acento,
  },
  puntoRadio: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colores.acento,
  },
  mensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 20,
    color: colores.textoEtiqueta,
    marginTop: 24,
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