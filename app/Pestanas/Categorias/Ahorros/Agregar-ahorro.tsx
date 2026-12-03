import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import type { DatosFormulario } from "@/components/finanzas/FormularioMovimiento";
import FormularioMovimiento from "@/components/finanzas/FormularioMovimiento";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import MensajeError from "@/components/ui/MensajeError";
import { colores } from "@/constants/colores";
import { useMetas } from "@/hooks/useMetas";
import { auth } from "@/servicios/firebase";
import { agregarAporte } from "@/servicios/servicioMetas";
import { fechaFormularioAISO } from "@/utilidades/formularioMovimiento";

export default function AgregarAhorro() {
  const router = useRouter();

  const parametros = useLocalSearchParams<{
    idMeta?: string | string[];
  }>();

  const idMeta = Array.isArray(parametros.idMeta)
    ? parametros.idMeta[0]
    : parametros.idMeta;

  const { uid, metas, cargando, error, reintentar } = useMetas();

  const [versionFormulario, setVersionFormulario] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setVersionFormulario((actual) => actual + 1);
    }, []),
  );

  const disponibles = metas.filter((meta) => meta.estado === "activa");

  const metaInicial = disponibles.find((meta) => meta.id === idMeta);

  async function guardar(datos: DatosFormulario): Promise<void> {
    const usuario = auth.currentUser;

    if (!usuario || usuario.uid !== uid) {
      throw new Error("Debes iniciar sesión para registrar un aporte.");
    }

    const meta = disponibles.find((opcion) => opcion.id === datos.opcionId);

    if (!meta) {
      throw new Error("Selecciona una meta activa de tu cuenta.");
    }

    if (!Number.isSafeInteger(datos.monto) || datos.monto <= 0) {
      throw new Error("Escribe el aporte en pesos enteros y mayor que cero.");
    }

    try {
      await agregarAporte(usuario.uid, meta.id, {
        fecha: fechaFormularioAISO(datos.fecha),
        monto: datos.monto,
      });
    } catch (fallo) {
      console.error("Error al guardar el aporte:", fallo);

      throw fallo;
    }

    router.dismissTo({
      pathname: "/Pestanas/Categorias/Ahorros/[idMeta]",
      params: { idMeta: meta.id },
    });
  }

  return (
    <PantallaBase
      conBarra
      encabezado={<EncabezadoPantalla titulo="Agregar ahorros" />}
    >
      <AvisoSinConexion />

      {cargando ? (
        <View style={styles.estado}>
          <ActivityIndicator size="large" color={colores.acento} />

          <Text style={styles.texto}>Cargando tus metas...</Text>
        </View>
      ) : error ? (
        <MensajeError mensaje={error} onReintentar={reintentar} />
      ) : !uid ? (
        <View style={styles.estado}>
          <Text style={styles.titulo}>Inicia sesión</Text>

          <Text style={styles.texto}>
            Necesitas una sesión para registrar ahorros.
          </Text>
        </View>
      ) : disponibles.length === 0 ? (
        <View style={styles.estado}>
          <Text style={styles.titulo}>No tienes metas activas</Text>

          <Text style={styles.texto}>
            Necesitas una meta activa antes de registrar un aporte.
          </Text>

          <Pressable
            style={styles.boton}
            onPress={() => router.replace("/Pestanas/Categorias/Ahorros")}
            accessibilityRole="button"
          >
            <Text style={styles.textoBoton}>Volver a Ahorros</Text>
          </Pressable>
        </View>
      ) : (
        <FormularioMovimiento
          key={`${uid}:${metaInicial?.id ?? "nueva"}:` + versionFormulario}
          opciones={disponibles}
          etiquetaOpcion="Categoría"
          textoOpcion="Selecciona la meta"
          opcionInicial={metaInicial?.id}
          mostrarDetalles={false}
          validarMonto={(monto) =>
            Number.isSafeInteger(monto) && monto > 0
              ? null
              : "Escribe el aporte en pesos enteros y mayor que cero."
          }
          onGuardar={guardar}
        />
      )}
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  estado: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    gap: 16,
  },
  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  texto: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoEtiqueta,
    textAlign: "center",
  },
  boton: {
    minHeight: 44,
    borderRadius: 24,
    backgroundColor: colores.acento,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  textoBoton: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.textoClaro,
  },
});
