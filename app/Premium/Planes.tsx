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

type Plan = {
  id: "mensual" | "anual";
  nombre: string;
  precio: string;
  periodo: string;
  recomendado: boolean;
  beneficios: string[];
};

const PLANES: Plan[] = [
  {
    id: "mensual",
    nombre: "Mensual",
    precio: "$15.000",
    periodo: "/mes",
    recomendado: false,
    beneficios: [
      "Acceso completo",
      "Informes inteligentes",
      "Presupuesto compartido",
    ],
  },
  {
    id: "anual",
    nombre: "Anual",
    precio: "$130.000",
    periodo: "/año",
    recomendado: true,
    beneficios: [
      "Todo lo del plan mensual",
      "Ahorra más",
      "Acceso prioritario",
    ],
  },
];

export default function PlanesPremium() {
  const insets = useSafeAreaInsets();

  function seleccionarPlan(plan: Plan) {
    router.push({
      pathname: "/Premium/Metodos-de-pago",
      params: {
        plan: plan.id,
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
                router.replace("/Premium/Beneficios");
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

        <Text style={styles.titulo}>
          Elige el plan que mejor se adapte a ti
        </Text>
      </View>

      <ScrollView
        style={styles.hoja}
        contentContainerStyle={[
          styles.contenido,
          {
            paddingBottom: Math.max(
              insets.bottom + 24,
              32
            ),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {PLANES.map((plan) => (
          <View
            key={plan.id}
            style={[
              styles.tarjeta,
              plan.recomendado && styles.tarjetaRecomendada,
            ]}
          >
            {plan.recomendado && (
              <View style={styles.insignia}>
                <Text style={styles.textoInsignia}>
                  Recomendado
                </Text>
              </View>
            )}

            <Text style={styles.nombrePlan}>
              {plan.nombre}
            </Text>

            <View style={styles.filaPrecio}>
              <Text style={styles.precio}>
                {plan.precio}
              </Text>

              <Text style={styles.periodo}>
                {plan.periodo}
              </Text>
            </View>

            <View style={styles.beneficios}>
              {plan.beneficios.map((beneficio) => (
                <View
                  key={beneficio}
                  style={styles.filaBeneficio}
                >
                  <Ionicons
                    name="checkmark"
                    size={19}
                    color={colores.acento}
                  />

                  <Text style={styles.textoBeneficio}>
                    {beneficio}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => seleccionarPlan(plan)}
              accessibilityRole="button"
              accessibilityLabel={`Seleccionar plan ${plan.nombre}, ${plan.precio} ${plan.periodo}`}
              style={({ pressed }) => [
                styles.boton,
                plan.recomendado && styles.botonDestacado,
                pressed && styles.presionado,
              ]}
            >
              <Text
                style={[
                  styles.textoBoton,
                  plan.recomendado && styles.textoBotonDestacado,
                ]}
              >
                Seleccionar
              </Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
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
    paddingBottom: 24,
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
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 22,
    lineHeight: 31,
    color: colores.textoPrincipal,
    textAlign: "center",
    marginTop: 32,
    paddingHorizontal: 12,
  },
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    overflow: "hidden",
  },
  contenido: {
    paddingHorizontal: 24,
    paddingTop: 36,
    gap: 22,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    backgroundColor: colores.fondoClaro,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  tarjetaRecomendada: {
    borderColor: colores.acento,
  },
  insignia: {
    position: "absolute",
    top: -13,
    right: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8AD3C",
    backgroundColor: "#FFF4CF",
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  textoInsignia: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 10,
    color: "#8A5900",
  },
  nombrePlan: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: "#687E83",
    marginBottom: 3,
  },
  filaPrecio: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 18,
  },
  precio: {
    fontFamily: "Poppins_700Bold",
    fontSize: 29,
    color: colores.textoEtiqueta,
  },
  periodo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#687E83",
  },
  beneficios: {
    gap: 10,
    marginBottom: 22,
  },
  filaBeneficio: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  textoBeneficio: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: colores.textoEtiqueta,
  },
  boton: {
    minHeight: 48,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colores.acento,
    backgroundColor: colores.fondoClaro,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  botonDestacado: {
    backgroundColor: "#0D7D49",
    borderColor: "#0D7D49",
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.acento,
  },
  textoBotonDestacado: {
    color: colores.textoClaro,
  },
  presionado: {
    opacity: 0.75,
  },
});