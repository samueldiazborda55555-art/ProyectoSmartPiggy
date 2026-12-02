import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "@/constants/colores";

type Metodo = "tarjeta" | "nequi" | "daviplata" | "paypal";

const NOMBRES: Record<Metodo, string> = {
  tarjeta: "Tarjeta",
  nequi: "Nequi",
  daviplata: "Daviplata",
  paypal: "PayPal",
};

function parametroUnico(
  valor: string | string[] | undefined
): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

export default function PagoPremium() {
  const insets = useSafeAreaInsets();

  const parametros = useLocalSearchParams<{
    plan?: string | string[];
    metodo?: string | string[];
  }>();

  const planRecibido = parametroUnico(parametros.plan);
  const metodoRecibido = parametroUnico(parametros.metodo);

  const plan =
    planRecibido === "mensual" || planRecibido === "anual"
      ? planRecibido
      : null;

  const metodo: Metodo | null =
    metodoRecibido === "tarjeta" ||
    metodoRecibido === "nequi" ||
    metodoRecibido === "daviplata" ||
    metodoRecibido === "paypal"
      ? metodoRecibido
      : null;

  const [numeroTarjeta, setNumeroTarjeta] = useState("");
  const [titular, setTitular] = useState("");
  const [vencimiento, setVencimiento] = useState("");
  const [cvv, setCvv] = useState("");
  const [celular, setCelular] = useState("");
  const [correo, setCorreo] = useState("");

  const [errores, setErrores] =
    useState<Record<string, string>>({});

  const [aviso, setAviso] = useState("");

  function limpiarMensajes() {
    setErrores({});
    setAviso("");
  }

  function cambiarTarjeta(texto: string) {
    const digitos = texto.replace(/\D/g, "").slice(0, 19);

    setNumeroTarjeta(digitos);
    limpiarMensajes();
  }

  function cambiarVencimiento(texto: string) {
    const digitos = texto.replace(/\D/g, "").slice(0, 4);

    setVencimiento(
      digitos.length > 2
        ? `${digitos.slice(0, 2)}/${digitos.slice(2)}`
        : digitos
    );

    limpiarMensajes();
  }

  function validar() {
    const nuevos: Record<string, string> = {};

    if (metodo === "tarjeta") {
      if (
        numeroTarjeta.length < 13 ||
        numeroTarjeta.length > 19
      ) {
        nuevos.tarjeta = "Ingresa entre 13 y 19 dígitos";
      }

      if (!titular.trim()) {
        nuevos.titular = "Ingresa el nombre del titular";
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vencimiento)) {
        nuevos.vencimiento = "Usa el formato MM/AA";
      } else {
        const [mes, anio] = vencimiento.split("/").map(Number);
        const hoy = new Date();
        const anioCompleto = 2000 + anio;

        if (
          anioCompleto < hoy.getFullYear() ||
          (anioCompleto === hoy.getFullYear() &&
            mes < hoy.getMonth() + 1)
        ) {
          nuevos.vencimiento = "La fecha ya venció";
        }
      }

      if (!/^\d{3,4}$/.test(cvv)) {
        nuevos.cvv = "Ingresa 3 o 4 dígitos";
      }
    }

    if (metodo === "nequi" || metodo === "daviplata") {
      if (!/^3\d{9}$/.test(celular)) {
        nuevos.celular =
          "Ingresa un celular colombiano de 10 dígitos";
      }
    }

    if (metodo === "paypal") {
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
      ) {
        nuevos.correo = "Ingresa un correo válido";
      }
    }

    setErrores(nuevos);

    return Object.keys(nuevos).length === 0;
  }

  function confirmarSuscripcion() {
  if (!plan || !metodo) return;

  setAviso("");

  if (!validar()) return;

  setCvv("");

  // Navegación de la maqueta.
  // No realiza cobros ni cambia el estado de suscripción.
  router.replace("/Premium/Bienvenida");
}

  function errorCampo(clave: string) {
    return errores[clave] ? (
      <Text style={styles.error}>
        {errores[clave]}
      </Text>
    ) : null;
  }

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.contenidoPantalla,
          { paddingTop: insets.top + 16 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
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
              <Text style={styles.verde}>Premium</Text>
            </Text>

            <View style={styles.espacioDerecho} />
          </View>

          <Text style={styles.titulo}>
            {metodo
              ? `Pagar con ${NOMBRES[metodo]}`
              : "Datos de pago"}
          </Text>
        </View>

        <View
          style={[
            styles.hoja,
            {
              paddingBottom: Math.max(
                insets.bottom + 20,
                28
              ),
            },
          ]}
        >
          {!plan || !metodo ? (
            <View>
              <Text style={styles.aviso}>
                Falta seleccionar un plan o método de pago.
              </Text>

              <Pressable
                style={styles.boton}
                onPress={() =>
                  router.replace("/Premium/Planes")
                }
                accessibilityRole="button"
              >
                <Text style={styles.textoBoton}>
                  Volver a Planes
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.resumen}>
                <View style={styles.textosResumen}>
                  <Text style={styles.nombrePlan}>
                    Plan {plan}
                  </Text>

                  <Text style={styles.subtexto}>
                    Piggy Premium
                  </Text>
                </View>

                <Text style={styles.precio}>
                  {plan === "anual" ? "$130.000" : "$15.000"}

                  <Text style={styles.periodo}>
                    {plan === "anual" ? " /año" : " /mes"}
                  </Text>
                </Text>
              </View>

              {metodo === "tarjeta" && (
                <>
                  <View style={styles.grupo}>
                    <Text style={styles.etiqueta}>
                      Número de tarjeta
                    </Text>

                    <View
                      style={[
                        styles.campoConIcono,
                        !!errores.tarjeta && styles.campoError,
                      ]}
                    >
                      <TextInput
                        style={styles.inputInterior}
                        value={
                          numeroTarjeta
                            .match(/.{1,4}/g)
                            ?.join(" ") ?? ""
                        }
                        onChangeText={cambiarTarjeta}
                        placeholder="0000 0000 0000 0000"
                        placeholderTextColor={
                          colores.textoSecundario
                        }
                        keyboardType="number-pad"
                        accessibilityLabel="Número de tarjeta de prueba"
                      />

                      <Ionicons
                        name="card-outline"
                        size={21}
                        color="#748985"
                      />
                    </View>

                    {errorCampo("tarjeta")}
                  </View>

                  <View style={styles.grupo}>
                    <Text style={styles.etiqueta}>
                      Nombre del titular
                    </Text>

                    <TextInput
                      style={[
                        styles.campo,
                        !!errores.titular && styles.campoError,
                      ]}
                      value={titular}
                      onChangeText={(valor) => {
                        setTitular(valor);
                        limpiarMensajes();
                      }}
                      placeholder="Como aparece en la tarjeta"
                      placeholderTextColor={
                        colores.textoSecundario
                      }
                      autoCapitalize="words"
                      autoCorrect={false}
                      accessibilityLabel="Nombre del titular"
                    />

                    {errorCampo("titular")}
                  </View>

                  <View style={styles.filaDatosTarjeta}>
                    <View style={styles.columnaDato}>
                      <Text style={styles.etiqueta}>
                        Vencimiento
                      </Text>

                      <TextInput
                        style={[
                          styles.campo,
                          !!errores.vencimiento &&
                            styles.campoError,
                        ]}
                        value={vencimiento}
                        onChangeText={cambiarVencimiento}
                        placeholder="MM/AA"
                        placeholderTextColor={
                          colores.textoSecundario
                        }
                        keyboardType="number-pad"
                        maxLength={5}
                        accessibilityLabel="Fecha de vencimiento"
                      />

                      {errorCampo("vencimiento")}
                    </View>

                    <View style={styles.columnaDato}>
                      <Text style={styles.etiqueta}>
                        CVV / CVC
                      </Text>

                      <TextInput
                        style={[
                          styles.campo,
                          !!errores.cvv && styles.campoError,
                        ]}
                        value={cvv}
                        onChangeText={(valor) => {
                          setCvv(
                            valor.replace(/\D/g, "").slice(0, 4)
                          );
                          limpiarMensajes();
                        }}
                        placeholder="•••"
                        placeholderTextColor={
                          colores.textoSecundario
                        }
                        keyboardType="number-pad"
                        secureTextEntry
                        maxLength={4}
                        autoCorrect={false}
                        autoCapitalize="none"
                        accessibilityLabel="Código de seguridad de la tarjeta"
                      />

                      {errorCampo("cvv")}
                    </View>
                  </View>
                </>
              )}

              {(metodo === "nequi" ||
                metodo === "daviplata") && (
                <View style={styles.grupo}>
                  <Text style={styles.etiqueta}>
                    Número de celular
                  </Text>

                  <View
                    style={[
                      styles.campoConIcono,
                      !!errores.celular && styles.campoError,
                    ]}
                  >
                    <Text style={styles.prefijo}>
                      +57
                    </Text>

                    <View style={styles.divisor} />

                    <TextInput
                      style={styles.inputInterior}
                      value={celular}
                      onChangeText={(valor) => {
                        setCelular(
                          valor.replace(/\D/g, "").slice(0, 10)
                        );
                        limpiarMensajes();
                      }}
                      placeholder="300 000 0000"
                      placeholderTextColor={
                        colores.textoSecundario
                      }
                      keyboardType="phone-pad"
                      maxLength={10}
                      accessibilityLabel="Número de celular"
                    />
                  </View>

                  {errorCampo("celular")}
                </View>
              )}

              {metodo === "paypal" && (
                <View style={styles.grupo}>
                  <Text style={styles.etiqueta}>
                    Correo de tu cuenta PayPal
                  </Text>

                  <TextInput
                    style={[
                      styles.campo,
                      !!errores.correo && styles.campoError,
                    ]}
                    value={correo}
                    onChangeText={(valor) => {
                      setCorreo(valor);
                      limpiarMensajes();
                    }}
                    placeholder="correo@ejemplo.com"
                    placeholderTextColor={
                      colores.textoSecundario
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    accessibilityLabel="Correo de PayPal"
                  />

                  {errorCampo("correo")}
                </View>
              )}

              <View style={styles.espacioFlexible} />

              {metodo !== "tarjeta" && (
                <View style={styles.informacion}>
                  <Ionicons
                    name="information-circle-outline"
                    size={19}
                    color={colores.acento}
                  />

                  <Text style={styles.textoInformacion}>
                    {metodo === "paypal"
                      ? "Cuando se conecte el pago, continuarás en PayPal para autorizarlo."
                      : `Cuando se conecte el pago, autorizarás la solicitud desde ${NOMBRES[metodo]}.`}
                  </Text>
                </View>
              )}

              {!!aviso && (
                <Text
                  style={styles.aviso}
                  accessibilityLiveRegion="polite"
                >
                  {aviso}
                </Text>
              )}

              <Pressable
                onPress={confirmarSuscripcion}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.boton,
                  pressed && styles.presionado,
                ]}
              >
                <Text style={styles.textoBoton}>
                  Confirmar suscripción
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondoClaro,
  },
  contenidoPantalla: {
    flexGrow: 1,
  },
  encabezado: {
    paddingHorizontal: 20,
    paddingBottom: 28,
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
    textAlign: "center",
    color: colores.textoEtiqueta,
  },
  verde: {
    color: colores.acento,
  },
  espacioDerecho: {
    width: 42,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 22,
    textAlign: "center",
    color: colores.textoPrincipal,
    marginTop: 30,
  },
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  resumen: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: colores.fondoClaro,
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
  },
  textosResumen: {
    flexShrink: 1,
  },
  nombrePlan: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.textoEtiqueta,
    textTransform: "capitalize",
  },
  subtexto: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#687E83",
  },
  precio: {
    fontFamily: "Poppins_700Bold",
    fontSize: 21,
    color: colores.textoEtiqueta,
  },
  periodo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#687E83",
  },
  grupo: {
    marginBottom: 24,
  },
  etiqueta: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: colores.textoEtiqueta,
    marginBottom: 8,
  },
  campo: {
    minHeight: 48,
    backgroundColor: colores.fondoClaro,
    borderWidth: 1,
    borderColor: "#A6B4B5",
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  campoConIcono: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colores.fondoClaro,
    borderWidth: 1,
    borderColor: "#A6B4B5",
    borderRadius: 13,
    paddingHorizontal: 14,
  },
  inputInterior: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  filaDatosTarjeta: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 24,
  },
  columnaDato: {
    flex: 1,
    minWidth: 0,
  },
  campoError: {
    borderColor: colores.error,
  },
  prefijo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.textoEtiqueta,
  },
  divisor: {
    width: 1,
    height: 24,
    backgroundColor: colores.borde,
  },
  error: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: colores.error,
    marginTop: 6,
  },
  espacioFlexible: {
    flex: 1,
    minHeight: 40,
  },
  informacion: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#DEF2E7",
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
  },
  textoInformacion: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 19,
    color: colores.textoEtiqueta,
  },
  aviso: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    color: colores.textoEtiqueta,
    marginBottom: 18,
  },
  boton: {
    minHeight: 54,
    borderRadius: 28,
    backgroundColor: "#0D7D49",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoClaro,
    textAlign: "center",
  },
  presionado: {
    opacity: 0.75,
  },
});