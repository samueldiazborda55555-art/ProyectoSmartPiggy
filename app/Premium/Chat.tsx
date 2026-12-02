import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colores } from "@/constants/colores";

type Mensaje = {
  id: string;
  autor: "asistente" | "usuario";
  texto: string;
};

const MENSAJE_INICIAL: Mensaje = {
  id: "bienvenida",
  autor: "asistente",
  texto: "Hola, soy tu AlcancIA. ¿En qué puedo ayudarte el día de hoy?",
};

export default function Chat() {
  const insets = useSafeAreaInsets();

  const [texto, setTexto] = useState("");
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    MENSAJE_INICIAL,
  ]);
  const [aviso, setAviso] = useState("");

  const listaRef = useRef<FlatList<Mensaje>>(null);
  const contador = useRef(0);

  function enviarMensaje() {
    const contenido = texto.trim();

    if (!contenido) return;

    contador.current += 1;

    const nuevoMensaje: Mensaje = {
      id: `usuario-${contador.current}`,
      autor: "usuario",
      texto: contenido,
    };

    setMensajes((anteriores) => [
      ...anteriores,
      nuevoMensaje,
    ]);

    setTexto("");
    setAviso(
      "La conexión con el asistente todavía no está disponible."
    );

    // Pendiente: enviar el mensaje al servicio de IA.
  }

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Pestanas/Inicio");
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          styles.encabezado,
          { paddingTop: insets.top + 12 },
        ]}
      >
        <View style={styles.filaEncabezado}>
          <Pressable
            onPress={volver}
            style={styles.botonVolver}
            accessibilityRole="button"
            accessibilityLabel="Volver a Inicio"
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={colores.textoEtiqueta}
            />
          </Pressable>

          <View style={styles.identidad}>
            <View style={styles.avatarTitulo}>
              <Image
                source={require("../../assets/images/cerdito-chat.png")}
                style={styles.cerditoTitulo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.nombre}>
              Alcanc
              <Text style={styles.nombreVerde}>IA</Text>
            </Text>
          </View>

          <Pressable
            onPress={() =>
              router.push("/Premium/Presentacion")
            }
            accessibilityRole="button"
            accessibilityLabel="Accede a Premium"
            style={({ pressed }) => [
              styles.botonPremium,
              pressed && styles.presionado,
            ]}
          >
            <Ionicons
              name="sparkles"
              size={17}
              color="#F9DC58"
            />

            <Text style={styles.textoPremium}>
              {"Accede a\nPremium"}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={15}
              color={colores.textoClaro}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.hoja}>
        <FlatList
          ref={listaRef}
          data={mensajes}
          keyExtractor={(mensaje) => mensaje.id}
          style={styles.lista}
          contentContainerStyle={styles.contenidoLista}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            listaRef.current?.scrollToEnd({
              animated: true,
            });
          }}
          renderItem={({ item }) => {
            const esUsuario = item.autor === "usuario";

            return (
              <View
                style={[
                  styles.filaMensaje,
                  esUsuario && styles.filaUsuario,
                ]}
              >
                {!esUsuario && (
                  <View style={styles.avatarMensaje}>
                    <Image
                      source={require("../../assets/images/cerdito-chat.png")}
                      style={styles.cerditoMensaje}
                      resizeMode="contain"
                    />
                  </View>
                )}

                <View
                  style={[
                    styles.burbuja,
                    esUsuario
                      ? styles.burbujaUsuario
                      : styles.burbujaAsistente,
                  ]}
                >
                  <Text style={styles.textoMensaje}>
                    {item.texto}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        {!!aviso && (
          <Text
            style={styles.aviso}
            accessibilityLiveRegion="polite"
          >
            {aviso}
          </Text>
        )}

        <View
          style={[
            styles.zonaEscritura,
            {
              paddingBottom: Math.max(
                insets.bottom,
                12
              ),
            },
          ]}
        >
          <View style={styles.campoMensaje}>
            <TextInput
              style={styles.input}
              value={texto}
              onChangeText={setTexto}
              placeholder="Escribe tu pregunta"
              placeholderTextColor={
                colores.textoSecundario
              }
              multiline
              maxLength={2000}
              textAlignVertical="center"
              accessibilityLabel="Mensaje para AlcancIA"
            />

            <Pressable
              onPress={() =>
                setAviso(
                  "La entrada por voz todavía no está disponible."
                )
              }
              style={styles.botonMicrofono}
              accessibilityRole="button"
              accessibilityLabel="Entrada por voz, pendiente"
            >
              <Ionicons
                name="mic-outline"
                size={21}
                color={colores.textoEtiqueta}
              />
            </Pressable>

            <Pressable
              onPress={enviarMensaje}
              disabled={!texto.trim()}
              accessibilityRole="button"
              accessibilityLabel="Enviar mensaje"
              accessibilityState={{
                disabled: !texto.trim(),
              }}
              style={({ pressed }) => [
                styles.botonEnviar,
                !texto.trim() && styles.deshabilitado,
                pressed && styles.presionado,
              ]}
            >
              <Ionicons
                name="paper-plane-outline"
                size={20}
                color={colores.textoClaro}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colores.fondoClaro,
  },
  encabezado: {
    backgroundColor: colores.fondoClaro,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  filaEncabezado: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  botonVolver: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colores.hojaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  identidad: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  avatarTitulo: {
  width: 58,
  height: 58,
  alignItems: "center",
  justifyContent: "center",
  },
  cerditoTitulo: {
  width: 56,
  height: 56,
  },
  nombre: {
    flexShrink: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 18,
    color: colores.textoEtiqueta,
  },
  nombreVerde: {
    color: colores.acento,
  },
  botonPremium: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 22,
    backgroundColor: colores.acento,
    borderWidth: 1,
    borderColor: "#75D875",
  },
  textoPremium: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 10,
    lineHeight: 13,
    color: colores.textoClaro,
    textAlign: "center",
  },
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    overflow: "hidden",
  },
  lista: {
    flex: 1,
  },
  contenidoLista: {
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 20,
    gap: 16,
  },
  filaMensaje: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  filaUsuario: {
    justifyContent: "flex-end",
  },
  avatarMensaje: {
  width: 52,
  height: 52,
  borderRadius: 26,
  backgroundColor: colores.fondoClaro,
  alignItems: "center",
  justifyContent: "center",
  },
  cerditoMensaje: {
  width: 50,
  height: 50,
 },
  burbuja: {
    maxWidth: "82%",
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderRadius: 20,
  },
  burbujaAsistente: {
    flexShrink: 1,
    backgroundColor: colores.fondoClaro,
    borderBottomLeftRadius: 5,
  },
  burbujaUsuario: {
    backgroundColor: colores.mentaClara,
    borderBottomRightRadius: 5,
  },
  textoMensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: colores.textoEtiqueta,
  },
  aviso: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    lineHeight: 17,
    color: colores.textoEtiqueta,
    textAlign: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  zonaEscritura: {
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  campoMensaje: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colores.fondoClaro,
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 40,
    maxHeight: 110,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  botonMicrofono: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colores.hojaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  botonEnviar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  deshabilitado: {
    opacity: 0.45,
  },
  presionado: {
    opacity: 0.75,
  },
});