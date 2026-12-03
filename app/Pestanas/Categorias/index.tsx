import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import FichaCategoria from "@/components/finanzas/FichaCategoria";
import PresupuestoMensual from "@/components/finanzas/PresupuestoMensual";
import ResumenSaldo from "@/components/finanzas/ResumenSaldo";
import MensajeError from "@/components/ui/MensajeError";
import { colores } from "@/constants/colores";
import { medidas } from "@/constants/espaciado";
import { useCategorias } from "@/hooks/useCategorias";
import { useMovimientos } from "@/hooks/useMovimientos";
import { auth } from "@/servicios/firebase";
import { crearCategoria } from "@/servicios/servicioCategorias";
import { calcularResumen } from "@/utilidades/resumenFinanciero";

export default function PantallaCategorias() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { movimientos } = useMovimientos();
  const resumen = calcularResumen(movimientos);

  const {
    uid,
    categorias,
    cargando,
    error,
    reintentar,
  } = useCategorias();

  const [modalVisible, setModalVisible] = useState(false);
  const [nombreNuevo, setNombreNuevo] = useState("");
  const [errorCategoria, setErrorCategoria] = useState("");
  const [guardando, setGuardando] = useState(false);
  const guardandoRef = useRef(false);

  function cerrarModal() {
    if (guardandoRef.current) return;

    setModalVisible(false);
    setNombreNuevo("");
    setErrorCategoria("");
  }

  function abrirModal() {
    setNombreNuevo("");
    setErrorCategoria("");
    setModalVisible(true);
  }

  async function guardarCategoria() {
    if (guardandoRef.current) return;

    const nombre = nombreNuevo.trim();

    if (!uid || auth.currentUser?.uid !== uid) {
      setErrorCategoria("Inicia sesión para crear una categoría.");
      return;
    }

    if (!nombre) {
      setErrorCategoria("Escribe el nombre de la categoría.");
      return;
    }

    // Coincide con las restricciones de tus reglas actuales.
    if (
      nombre.length > 40 ||
      !/^[A-Za-z0-9_-]+( [A-Za-z0-9_-]+)*$/.test(nombre)
    ) {
      setErrorCategoria(
        "Usa hasta 40 caracteres: letras sin tildes, números, espacios simples, guiones o guiones bajos.",
      );
      return;
    }

    const yaExiste = categorias.some(
      (categoria) =>
        categoria.nombre.trim().toLowerCase() === nombre.toLowerCase(),
    );

    if (yaExiste) {
      setErrorCategoria("Ya existe una categoría con ese nombre.");
      return;
    }

    guardandoRef.current = true;
    setGuardando(true);
    setErrorCategoria("");

    try {
      await crearCategoria(uid, {
        nombre,
        icono: "personalizada",
      });

      // useCategorias recibe la nueva categoría desde Firebase.
      setModalVisible(false);
      setNombreNuevo("");
    } catch (fallo) {
      console.error("Error al crear categoría:", fallo);

      const codigo = (fallo as { code?: string } | null)?.code;

      setErrorCategoria(
        codigo === "permission-denied"
          ? "Firebase no permitió guardar la categoría. Revisa las reglas y el campo claveReserva del servicio."
          : fallo instanceof Error
            ? fallo.message
            : "No pudimos guardar la categoría. Inténtalo nuevamente.",
      );
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  }

  return (
    <View style={styles.fondo}>
      <View style={styles.pantalla}>
        <View
          style={[
            styles.encabezado,
            { paddingTop: insets.top + 16 },
          ]}
        >
          <View style={styles.barraTitulo}>
            <Pressable
              style={styles.lado}
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace("/Pestanas/Inicio");
                }
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Volver"
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={colores.textoPrincipal}
              />
            </Pressable>

            <Text style={styles.titulo}>Categorías</Text>

            <Pressable
              style={styles.ladoDerecho}
              onPress={() => router.push("/Notificaciones")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Ver notificaciones"
            >
              <View style={styles.campana}>
                <Ionicons
                  name="notifications-outline"
                  size={18}
                  color={colores.textoEtiqueta}
                />
              </View>
            </Pressable>
          </View>

          <View style={styles.resumen}>
            <ResumenSaldo
              saldoTotal={resumen.saldo}
              gastoTotal={resumen.gastoTotal}
            />
          </View>

          <PresupuestoMensual movimientos={movimientos} />
        </View>

        <ScrollView
          style={styles.hoja}
          contentContainerStyle={[
            styles.cuadricula,
            {
              paddingBottom:
                medidas.alturaBarra + insets.bottom + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {cargando ? (
            <Text style={styles.aviso}>
              Cargando categorías...
            </Text>
          ) : error ? (
            <View style={styles.estado}>
              <MensajeError
                mensaje={error}
                onReintentar={reintentar}
              />
            </View>
          ) : !uid ? (
            <Text style={styles.aviso}>
              Inicia sesión para consultar tus categorías.
            </Text>
          ) : (
            categorias.map((categoria) => (
              <View key={categoria.id} style={styles.celda}>
                <FichaCategoria
                  categoria={categoria}
                  alPresionar={
                    categoria.id === "mas"
                      ? abrirModal
                      : categoria.id === "ahorros"
                        ? () =>
                            router.push(
                              "/Pestanas/Categorias/Ahorros",
                            )
                        : () =>
                            router.push({
                              pathname:
                                "/Pestanas/Categorias/[IdCategoria]",
                              params: {
                                IdCategoria: categoria.id,
                              },
                            })
                  }
                />
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={cerrarModal}
      >
        <KeyboardAvoidingView
          style={styles.fondoModal}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View
            style={styles.tarjetaModal}
            accessibilityViewIsModal
          >
            <Text style={styles.tituloModal}>
              Nueva categoría
            </Text>

            <TextInput
              style={[
                styles.campo,
                !!errorCategoria && styles.campoError,
              ]}
              placeholder="Nombre de la categoría"
              placeholderTextColor={colores.textoSecundario}
              value={nombreNuevo}
              editable={!guardando}
              onChangeText={(texto) => {
                setNombreNuevo(texto);
                setErrorCategoria("");
              }}
              onSubmitEditing={() => {
                void guardarCategoria();
              }}
              autoFocus
              autoCapitalize="sentences"
              maxLength={40}
              accessibilityLabel="Nombre de la categoría"
            />

            {!!errorCategoria && (
              <Text
                style={styles.error}
                accessibilityLiveRegion="polite"
              >
                {errorCategoria}
              </Text>
            )}

            <View style={styles.botones}>
              <Pressable
                style={[
                  styles.botonCancelar,
                  guardando && styles.deshabilitado,
                ]}
                onPress={cerrarModal}
                disabled={guardando}
                accessibilityRole="button"
              >
                <Text style={styles.textoCancelar}>
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.botonGuardar,
                  guardando && styles.deshabilitado,
                ]}
                onPress={() => {
                  void guardarCategoria();
                }}
                disabled={guardando}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: guardando,
                  busy: guardando,
                }}
              >
                <Text style={styles.textoGuardar}>
                  {guardando ? "Guardando..." : "Guardar"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: colores.fondo,
    alignItems: "center",
  },
  pantalla: {
    flex: 1,
    width: "100%",
    maxWidth: 430,
  },
  encabezado: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 16,
  },
  barraTitulo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 40,
  },
  lado: {
    width: 34,
    height: 34,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  ladoDerecho: {
    width: 34,
    height: 34,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: colores.textoPrincipal,
  },
  campana: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  resumen: {
    marginTop: 4,
  },
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
  },
  cuadricula: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingTop: 36,
  },
  celda: {
    width: "33.33%",
    alignItems: "center",
    marginBottom: 28,
  },
  estado: {
    width: "100%",
    paddingHorizontal: 8,
  },
  aviso: {
    width: "100%",
    textAlign: "center",
    fontFamily: "Poppins_400Regular",
    color: colores.textoPrincipal,
    paddingHorizontal: 16,
  },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  tarjetaModal: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colores.fondoClaro,
    borderRadius: 20,
    padding: 24,
    gap: 16,
  },
  tituloModal: {
    fontFamily: "Poppins_500Medium",
    fontSize: 18,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  campo: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
    padding: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
    color: colores.textoPrincipal,
  },
  campoError: {
    borderColor: colores.error,
  },
  error: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: colores.error,
  },
  botones: {
    flexDirection: "row",
    gap: 12,
  },
  botonCancelar: {
    flex: 1,
    minHeight: 44,
    padding: 12,
    borderRadius: 24,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  textoCancelar: {
    fontFamily: "Poppins_400Regular",
    color: colores.textoPrincipal,
  },
  botonGuardar: {
    flex: 1,
    minHeight: 44,
    padding: 12,
    borderRadius: 24,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  textoGuardar: {
    fontFamily: "Poppins_500Medium",
    color: colores.textoClaro,
  },
  deshabilitado: {
    opacity: 0.6,
  },
});