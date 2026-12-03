import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import { colores } from "@/constants/colores";
import { auth } from "@/servicios/firebase";
import { crearMeta } from "@/servicios/servicioMetas";
import { convertirMonto } from "@/utilidades/formularioMovimiento";

const ICONOS = [
  { nombre: "wallet-outline", etiqueta: "General" },
  { nombre: "airplane", etiqueta: "Viaje" },
  { nombre: "car", etiqueta: "Vehículo" },
  { nombre: "home", etiqueta: "Hogar" },
  { nombre: "school", etiqueta: "Estudios" },
  { nombre: "gift-outline", etiqueta: "Regalo" },
] as const;

export default function CrearMeta() {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [icono, setIcono] = useState("wallet-outline");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const envioEnCurso = useRef(false);

  async function guardar() {
    if (envioEnCurso.current) return;

    Keyboard.dismiss();
    setError("");

    const usuario = auth.currentUser;

    if (!usuario) {
      setError("Inicia sesión para crear tu meta.");
      return;
    }

    if (!nombre.trim()) {
      setError("Escribe el nombre de tu meta.");
      return;
    }

    const montoObjetivo = convertirMonto(objetivo);

    if (montoObjetivo === null) {
      setError("Escribe un objetivo mayor que cero. Ejemplo: 100.000.");
      return;
    }

    envioEnCurso.current = true;
    setGuardando(true);

    let idCreado: string;

    try {
      const meta = await crearMeta(usuario.uid, {
        nombre: nombre.trim(),
        icono,
        montoObjetivo,
      });

      idCreado = meta.id;
    } catch (fallo) {
      console.error("Error al crear la meta:", fallo);
      setError("No pudimos crear tu meta. Inténtalo nuevamente.");
      return;
    } finally {
      envioEnCurso.current = false;
      setGuardando(false);
    }

    setNombre("");
    setObjetivo("");
    setIcono("wallet-outline");

    router.replace({
      pathname: "/Pestanas/Categorias/Ahorros/[idMeta]",
      params: { idMeta: idCreado },
    });
  }

  return (
    <PantallaBase
      conBarra
      encabezado={<EncabezadoPantalla titulo="Crear meta" />}
    >
      <Text style={styles.introduccion}>
        Dale un nombre a tu meta y decide cuánto quieres ahorrar.
      </Text>

      <Text style={styles.etiqueta}>Nombre de la meta</Text>

      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={(texto) => {
          setNombre(texto);
          setError("");
        }}
        placeholder="Escribe tu meta"
        placeholderTextColor={colores.textoSecundario}
        autoCapitalize="sentences"
        maxLength={60}
        editable={!guardando}
        accessibilityLabel="Nombre de la meta"
      />

      <Text style={styles.etiqueta}>¿Cuánto quieres ahorrar?</Text>

      <TextInput
        style={styles.input}
        value={objetivo}
        onChangeText={(texto) => {
          setObjetivo(texto);
          setError("");
        }}
        placeholder="Ejemplo: 100.000"
        placeholderTextColor={colores.textoSecundario}
        keyboardType="decimal-pad"
        editable={!guardando}
        accessibilityLabel="Monto objetivo"
      />

      <Text style={styles.ayuda}>
        Usa puntos para miles y coma para decimales.
      </Text>

      <Text style={styles.etiqueta}>Elige un ícono</Text>

      <View style={styles.iconos}>
        {ICONOS.map((opcion) => {
          const seleccionado = icono === opcion.nombre;

          return (
            <Pressable
              key={opcion.nombre}
              style={[
                styles.opcionIcono,
                seleccionado && styles.iconoSeleccionado,
              ]}
              disabled={guardando}
              onPress={() => setIcono(opcion.nombre)}
              accessibilityRole="radio"
              accessibilityLabel={opcion.etiqueta}
              accessibilityState={{ checked: seleccionado }}
            >
              <MaterialCommunityIcons
                name={opcion.nombre}
                size={30}
                color={
                  seleccionado ? colores.textoClaro : colores.textoEtiqueta
                }
              />

              <Text
                style={[styles.nombreIcono, seleccionado && styles.textoClaro]}
              >
                {opcion.etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.ayuda}>Tu meta comenzará con $0 ahorrados.</Text>

      {!!error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}

      <Pressable
        style={[styles.boton, guardando && styles.deshabilitado]}
        onPress={() => {
          void guardar();
        }}
        disabled={guardando}
        accessibilityRole="button"
        accessibilityState={{
          disabled: guardando,
          busy: guardando,
        }}
      >
        {guardando && (
          <ActivityIndicator size="small" color={colores.textoClaro} />
        )}

        <Text style={styles.textoBoton}>
          {guardando ? "Creando..." : "Crear meta"}
        </Text>
      </Pressable>
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  introduccion: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoEtiqueta,
    marginBottom: 24,
  },
  etiqueta: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    backgroundColor: colores.fondoClaro,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
    marginBottom: 20,
  },
  ayuda: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: colores.textoEtiqueta,
    marginBottom: 20,
  },
  iconos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  opcionIcono: {
    width: "30%",
    minHeight: 82,
    borderRadius: 16,
    backgroundColor: colores.fondoClaro,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 8,
  },
  iconoSeleccionado: {
    backgroundColor: colores.acento,
  },
  nombreIcono: {
    fontFamily: "Poppins_400Regular",
    fontSize: 10,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  textoClaro: {
    color: colores.textoClaro,
  },
  error: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 18,
    color: colores.error,
    textAlign: "center",
    marginBottom: 16,
  },
  boton: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 44,
    borderRadius: 24,
    backgroundColor: colores.acento,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.textoClaro,
  },
  deshabilitado: {
    opacity: 0.5,
  },
});
