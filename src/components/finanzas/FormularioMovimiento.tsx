import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { CATEGORIAS } from "@/constants/categorias";
import { colores } from "@/constants/colores";
import {
  convertirMonto,
  formatearFechaFormulario,
  leerFecha,
} from "@/utilidades/formularioMovimiento";

import CalendarioMensual from "./CalendarioMensual";

export interface Opcion {
  id: string;
  nombre: string;
}

export interface DatosFormulario {
  fecha: string;
  opcionId: string | null;
  monto: number;
  nombre: string;
  mensaje: string;
}

interface Props {
  opciones?: Opcion[];
  etiquetaOpcion?: string;
  textoOpcion?: string;
  opcionInicial?: string;
  etiquetaNombre?: string;
  placeholderNombre?: string;
  textoGuardar?: string;
  datosIniciales?: Partial<DatosFormulario>;
  mostrarDetalles?: boolean;
  validarMonto?: (monto: number) => string | null;
  onGuardar?: (
    datos: DatosFormulario
  ) => void | Promise<void>;
}

const SIN_MARCAS = new Set<number>();

export default function FormularioMovimiento({
  opciones = CATEGORIAS.filter((c) => c.id !== "mas"),
  etiquetaOpcion = "Categoría",
  textoOpcion = "Selecciona la categoría",
  opcionInicial,
  etiquetaNombre = "Nombre del gasto",
  placeholderNombre = "Ejemplo: Mercado",
  textoGuardar = "Guardar",
  datosIniciales,
  mostrarDetalles = true,
  validarMonto,
  onGuardar,
}: Props) {
  const [fecha, setFecha] = useState(
    () => datosIniciales?.fecha ?? formatearFechaFormulario()
  );

  const [opcionId, setOpcionId] = useState<string | null>(
    () => datosIniciales?.opcionId ?? opcionInicial ?? null
  );

  const [monto, setMonto] = useState(() =>
    datosIniciales?.monto !== undefined
      ? datosIniciales.monto.toLocaleString("es-CO", {
          maximumFractionDigits: 2,
        })
      : ""
  );

  const [nombre, setNombre] = useState(
    () => datosIniciales?.nombre ?? ""
  );

  const [mensaje, setMensaje] = useState(
    () => datosIniciales?.mensaje ?? ""
  );

  const [abierto, setAbierto] = useState(false);
  const [mostrarCalendario, setMostrarCalendario] =
    useState(false);

  const [anio, setAnio] = useState(
    () => new Date().getFullYear()
  );

  const [mes, setMes] = useState(
    () => new Date().getMonth()
  );

  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const envioEnCurso = useRef(false);

  const seleccionada = opciones.find(
    (opcion) => opcion.id === opcionId
  );

  const fechaElegida = leerFecha(fecha);

  const diaSeleccionado =
    fechaElegida !== null &&
    fechaElegida.getFullYear() === anio &&
    fechaElegida.getMonth() === mes
      ? fechaElegida.getDate()
      : null;

  function abrirCalendario() {
    Keyboard.dismiss();
    setAbierto(false);

    const referencia = leerFecha(fecha) ?? new Date();

    setAnio(referencia.getFullYear());
    setMes(referencia.getMonth());
    setMostrarCalendario(true);
  }

  async function guardar() {
    if (envioEnCurso.current || !onGuardar) return;

    Keyboard.dismiss();
    setError("");

    if (!leerFecha(fecha)) {
      setError("Escribe una fecha válida en DD/MM/AAAA.");
      return;
    }

    if (!seleccionada) {
      setError("Selecciona una opción de la lista.");
      return;
    }

    const montoNumerico = convertirMonto(monto);

    if (montoNumerico === null) {
      setError(
        "Escribe un monto mayor que cero. Ejemplo: 150.000,50."
      );
      return;
    }

    const errorMonto = validarMonto?.(montoNumerico);
    if (errorMonto) {
      setError(errorMonto);
      return;
    }

    if (mostrarDetalles && !nombre.trim()) {
      setError("Escribe el nombre del movimiento.");
      return;
    }

    envioEnCurso.current = true;
    setGuardando(true);
    setAbierto(false);

    try {
      await onGuardar({
        fecha: fecha.trim(),
        opcionId,
        monto: montoNumerico,
        nombre: nombre.trim(),
        mensaje: mensaje.trim(),
      });
    } catch (fallo) {
      console.error("Error al guardar movimiento:", fallo);

      setError(
        "No pudimos guardar. Revisa tu conexión e inténtalo nuevamente."
      );
    } finally {
      envioEnCurso.current = false;
      setGuardando(false);
    }
  }

  return (
    <View style={styles.formulario}>
      <View style={styles.bloque}>
        <Text style={styles.etiqueta}>Fecha</Text>

        <View style={styles.campoFecha}>
          <TextInput
            style={styles.inputFecha}
            value={fecha}
            onChangeText={(texto) => {
              setFecha(texto);
              setError("");
            }}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={colores.textoSecundario}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            editable={!guardando}
            accessibilityLabel="Fecha"
          />

          <Pressable
            style={styles.iconoFecha}
            onPress={abrirCalendario}
            disabled={guardando}
            accessibilityRole="button"
            accessibilityLabel="Elegir fecha"
          >
            <Ionicons
              name="calendar-outline"
              size={20}
              color={colores.textoClaro}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.bloque}>
        <Text style={styles.etiqueta}>
          {etiquetaOpcion}
        </Text>

        <Pressable
          style={styles.selector}
          disabled={guardando}
          onPress={() => {
            Keyboard.dismiss();
            setAbierto((actual) => !actual);
          }}
          accessibilityRole="button"
          accessibilityLabel={etiquetaOpcion}
          accessibilityState={{ expanded: abierto }}
        >
          <Text
            style={[
              styles.textoSelector,
              !seleccionada && styles.placeholder,
            ]}
          >
            {seleccionada?.nombre ?? textoOpcion}
          </Text>

          <Ionicons
            name={abierto ? "chevron-up" : "chevron-down"}
            size={18}
            color={colores.acento}
          />
        </Pressable>

        {abierto && (
          <View style={styles.lista}>
            {opciones.length === 0 ? (
              <Text style={styles.sinOpciones}>
                No hay opciones disponibles.
              </Text>
            ) : (
              opciones.map((opcion) => (
                <Pressable
                  key={opcion.id}
                  style={styles.item}
                  onPress={() => {
                    setOpcionId(opcion.id);
                    setAbierto(false);
                    setError("");
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{
                    checked: opcion.id === opcionId,
                  }}
                >
                  <Text style={styles.textoSelector}>
                    {opcion.nombre}
                  </Text>

                  {opcion.id === opcionId && (
                    <Ionicons
                      name="checkmark"
                      size={20}
                      color={colores.acento}
                    />
                  )}
                </Pressable>
              ))
            )}
          </View>
        )}
      </View>

      <View style={styles.bloque}>
        <Text style={styles.etiqueta}>Monto</Text>

        <TextInput
          style={styles.input}
          value={monto}
          onChangeText={(texto) => {
            setMonto(texto);
            setError("");
          }}
          placeholder="Ejemplo: 150.000,50"
          placeholderTextColor={colores.textoSecundario}
          keyboardType="decimal-pad"
          editable={!guardando}
          accessibilityLabel="Monto"
        />

        <Text style={styles.ayuda}>
          Usa puntos para miles y coma para decimales.
        </Text>
      </View>

      {mostrarDetalles && (
        <>
          <View style={styles.bloque}>
            <Text style={styles.etiqueta}>
              {etiquetaNombre}
            </Text>

            <TextInput
              style={styles.input}
              value={nombre}
              onChangeText={(texto) => {
                setNombre(texto);
                setError("");
              }}
              placeholder={placeholderNombre}
              placeholderTextColor={colores.textoSecundario}
              autoCapitalize="sentences"
              maxLength={100}
              editable={!guardando}
              accessibilityLabel={etiquetaNombre}
            />
          </View>

          <View style={styles.bloque}>
            <Text style={styles.etiqueta}>
              Mensaje (opcional)
            </Text>

            <TextInput
              style={styles.mensaje}
              value={mensaje}
              onChangeText={(texto) => {
                setMensaje(texto);
                setError("");
              }}
              placeholder="Escribe una nota"
              placeholderTextColor={colores.textoSecundario}
              multiline
              maxLength={500}
              editable={!guardando}
              accessibilityLabel="Mensaje opcional"
            />
          </View>
        </>
      )}

      {!!error && (
        <Text
          style={styles.error}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.boton,
          pressed && styles.presionado,
          (guardando || !onGuardar) &&
            styles.deshabilitado,
        ]}
        onPress={() => {
          void guardar();
        }}
        disabled={guardando || !onGuardar}
        accessibilityRole="button"
        accessibilityState={{
          disabled: guardando || !onGuardar,
          busy: guardando,
        }}
      >
        {guardando && (
          <ActivityIndicator
            size="small"
            color={colores.textoClaro}
          />
        )}

        <Text style={styles.textoBoton}>
          {guardando ? "Guardando..." : textoGuardar}
        </Text>
      </Pressable>

      <Modal
        visible={mostrarCalendario}
        transparent
        animationType="fade"
        onRequestClose={() => setMostrarCalendario(false)}
      >
        <View style={styles.fondoModal}>
          <Pressable
            style={styles.capaFondo}
            onPress={() => setMostrarCalendario(false)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar calendario"
          />

          <View
            style={styles.tarjetaModal}
            accessibilityViewIsModal
          >
            <View style={styles.cabeceraModal}>
              <Text style={styles.tituloModal}>
                Seleccionar fecha
              </Text>

              <Pressable
                style={styles.cerrar}
                onPress={() => setMostrarCalendario(false)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar calendario"
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colores.textoPrincipal}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <CalendarioMensual
                anio={anio}
                mes={mes}
                diaSeleccionado={diaSeleccionado}
                diasConMovimientos={SIN_MARCAS}
                onCambiarMes={setMes}
                onCambiarAnio={setAnio}
                onSeleccionarDia={(dia) => {
                  const elegida = new Date(0);

                  elegida.setFullYear(anio, mes, dia);
                  elegida.setHours(12, 0, 0, 0);

                  setFecha(
                    formatearFechaFormulario(elegida)
                  );
                  setError("");
                  setMostrarCalendario(false);
                }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  formulario: {
    width: "100%",
  },
  bloque: {
    marginBottom: 20,
  },
  etiqueta: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
    marginBottom: 7,
  },
  input: {
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: colores.fondoClaro,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  campoFecha: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: colores.fondoClaro,
    paddingLeft: 14,
    paddingRight: 6,
  },
  inputFecha: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  iconoFecha: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  selector: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderRadius: 16,
    backgroundColor: colores.fondoClaro,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  textoSelector: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  placeholder: {
    color: colores.textoSecundario,
  },
  lista: {
    marginTop: 6,
    backgroundColor: colores.fondoClaro,
    borderRadius: 16,
    overflow: "hidden",
  },
  item: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  sinOpciones: {
    padding: 14,
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: colores.textoEtiqueta,
  },
  mensaje: {
    minHeight: 130,
    borderRadius: 16,
    backgroundColor: colores.fondoClaro,
    padding: 14,
    textAlignVertical: "top",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  ayuda: {
    marginTop: 6,
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: colores.textoEtiqueta,
  },
  error: {
    marginBottom: 16,
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: colores.error,
    textAlign: "center",
  },
  boton: {
    alignSelf: "center",
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 24,
    backgroundColor: colores.acento,
    paddingVertical: 12,
    paddingHorizontal: 40,
    marginTop: 8,
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.textoClaro,
  },
  presionado: {
    opacity: 0.75,
  },
  deshabilitado: {
    opacity: 0.5,
  },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(3, 19, 20, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  capaFondo: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  tarjetaModal: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "85%",
    borderRadius: 24,
    backgroundColor: colores.fondoClaro,
    padding: 20,
  },
  cabeceraModal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  tituloModal: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: colores.textoPrincipal,
  },
  cerrar: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});