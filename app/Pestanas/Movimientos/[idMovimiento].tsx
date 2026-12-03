import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";
import { colores } from "@/constants/colores";
import { useCategorias } from "@/hooks/useCategorias";
import { useMovimientos } from "@/hooks/useMovimientos";
import { auth } from "@/servicios/firebase";
import { eliminarMovimiento } from "@/servicios/servicioMovimientos";
import { formatearFechaHora } from "@/utilidades/formatearFecha";
import { formatearMoneda } from "@/utilidades/formatearMoneda";

export default function DetalleMovimiento() {
  const router = useRouter();

  const parametros = useLocalSearchParams<{
    idMovimiento?: string | string[];
  }>();

  const idMovimiento = Array.isArray(parametros.idMovimiento)
    ? parametros.idMovimiento[0]
    : parametros.idMovimiento;

  const {
    movimientos,
    idUsuario,
    cargando,
    error,
    reintentar,
  } = useMovimientos();

  const { categorias } = useCategorias();

  const [confirmacionVisible, setConfirmacionVisible] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState("");
  const [eliminado, setEliminado] = useState(false);
  const eliminandoRef = useRef(false);

  const movimiento = movimientos.find(
    (opcion) => opcion.id === idMovimiento,
  );

  const categoria = categorias.find(
    (opcion) => opcion.id === movimiento?.categoriaId,
  );

  function cerrarConfirmacion() {
    if (eliminandoRef.current) return;
    setConfirmacionVisible(false);
    setErrorEliminar("");
  }

  async function confirmarEliminacion() {
    if (eliminandoRef.current || !movimiento) return;

    const usuario = auth.currentUser;

    if (!usuario || usuario.uid !== idUsuario) {
      setErrorEliminar(
        "Tu sesión cambió. Vuelve a iniciar sesión antes de eliminar.",
      );
      return;
    }

    eliminandoRef.current = true;
    setEliminando(true);
    setErrorEliminar("");

    try {
      await eliminarMovimiento(usuario.uid, movimiento.id);
      setConfirmacionVisible(false);
      setEliminado(true);
    } catch (fallo) {
      console.error("Error al eliminar movimiento:", fallo);
      setErrorEliminar(
        "No pudimos eliminar el movimiento. Inténtalo nuevamente.",
      );
    } finally {
      eliminandoRef.current = false;
      setEliminando(false);
    }
  }

  if (cargando) {
    return <PantallaCarga mensaje="Cargando movimiento..." />;
  }

  if (error) {
    return (
      <PantallaBase
        conBarra
        encabezado={
          <EncabezadoPantalla titulo="Detalle del movimiento" />
        }
      >
        <MensajeError
          mensaje={error}
          onReintentar={() => {
            void reintentar();
          }}
        />
      </PantallaBase>
    );
  }

  if (eliminado || (!movimiento && !eliminando)) {
    return (
      <PantallaBase
        conBarra
        encabezado={
          <EncabezadoPantalla titulo="Detalle del movimiento" />
        }
      >
        <EstadoVacio
          titulo={
            eliminado
              ? "Movimiento eliminado"
              : "Movimiento no disponible"
          }
          mensaje={
            eliminado
              ? "El registro se eliminó y tus totales se actualizarán automáticamente."
              : "Este registro no está disponible en tu cuenta."
          }
          icono={
            eliminado
              ? "checkmark-circle-outline"
              : "document-outline"
          }
          textoAccion="Ver movimientos"
          onAccion={() =>
            router.replace("/Pestanas/Movimientos")
          }
        />
      </PantallaBase>
    );
  }

  // El registro puede desaparecer mientras se confirma su eliminación.
  if (!movimiento) {
    return <PantallaCarga mensaje="Eliminando movimiento..." />;
  }

  const esGasto = movimiento.tipo === "gasto";

  return (
    <PantallaBase
      conBarra
      encabezado={
        <EncabezadoPantalla titulo="Detalle del movimiento" />
      }
    >
      <View style={styles.tarjeta}>
        <Text style={styles.tipo}>
          {esGasto ? "Gasto" : "Ingreso"}
        </Text>

        <Text style={styles.nombre}>
          {movimiento.nombre}
        </Text>

        <Text
          style={[
            styles.monto,
            {
              color: esGasto
                ? colores.azul
                : colores.acento,
            },
          ]}
        >
          {esGasto ? "-" : ""}
          {formatearMoneda(movimiento.monto)}
        </Text>

        <Text style={styles.etiqueta}>Fecha y hora</Text>
        <Text style={styles.valor}>
          {formatearFechaHora(movimiento.fecha)}
        </Text>

        <Text style={styles.etiqueta}>Categoría</Text>
        <Text style={styles.valor}>
          {categoria?.nombre ??
            (esGasto ? "Categoría personalizada" : "Ingresos")}
        </Text>

        {!!movimiento.etiqueta && (
          <>
            <Text style={styles.etiqueta}>Etiqueta</Text>
            <Text style={styles.valor}>
              {movimiento.etiqueta}
            </Text>
          </>
        )}

        {!!movimiento.mensaje && (
          <>
            <Text style={styles.etiqueta}>Mensaje</Text>
            <Text style={styles.valor}>
              {movimiento.mensaje}
            </Text>
          </>
        )}
      </View>

            <Pressable
        style={[
          styles.botonEliminar,
          { backgroundColor: colores.acento },
        ]}
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: "/Pestanas/Movimientos/Editar-movimiento",
            params: {
              idMovimiento: movimiento.id,
            },
          })
        }
      >
        <Text style={styles.textoBoton}>
          Editar movimiento
        </Text>
      </Pressable>

      <Pressable
        style={styles.botonEliminar}
        accessibilityRole="button"
        onPress={() => {
          setErrorEliminar("");
          setConfirmacionVisible(true);
        }}
      >
        <Text style={styles.textoBoton}>
          Eliminar movimiento
        </Text>
      </Pressable>

      <Modal
        visible={confirmacionVisible}
        transparent
        animationType="fade"
        onRequestClose={cerrarConfirmacion}
      >
        <View style={styles.fondoModal}>
          <View
            style={styles.modal}
            accessibilityViewIsModal
          >
            <Text style={styles.tituloModal}>
              ¿Eliminar este movimiento?
            </Text>

            <Text style={styles.valor}>
              Se eliminará “{movimiento.nombre}” y se
              actualizarán tus totales. Esta acción no se
              puede deshacer.
            </Text>

            {!!errorEliminar && (
              <Text
                style={styles.error}
                accessibilityLiveRegion="polite"
              >
                {errorEliminar}
              </Text>
            )}

            <Pressable
              style={[
                styles.botonEliminar,
                eliminando && styles.deshabilitado,
              ]}
              disabled={eliminando}
              accessibilityRole="button"
              accessibilityState={{
                disabled: eliminando,
                busy: eliminando,
              }}
              onPress={() => {
                void confirmarEliminacion();
              }}
            >
              <Text style={styles.textoBoton}>
                {eliminando
                  ? "Eliminando..."
                  : "Sí, eliminar"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.botonCancelar}
              disabled={eliminando}
              accessibilityRole="button"
              onPress={cerrarConfirmacion}
            >
              <Text style={styles.valor}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.fondoClaro,
    borderRadius: 20,
    padding: 20,
    gap: 8,
  },
  tipo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoEtiqueta,
  },
  nombre: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 20,
    color: colores.textoPrincipal,
  },
  monto: {
    fontFamily: "Poppins_700Bold",
    fontSize: 26,
    marginBottom: 12,
  },
  etiqueta: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 12,
    color: colores.textoEtiqueta,
    marginTop: 12,
  },
  valor: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: colores.textoPrincipal,
  },
  botonEliminar: {
    minHeight: 44,
    backgroundColor: colores.error,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.textoClaro,
    textAlign: "center",
  },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modal: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colores.fondoClaro,
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  tituloModal: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 17,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  botonCancelar: {
    minHeight: 44,
    borderRadius: 24,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  error: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: colores.error,
  },
  deshabilitado: {
    opacity: 0.6,
  },
});