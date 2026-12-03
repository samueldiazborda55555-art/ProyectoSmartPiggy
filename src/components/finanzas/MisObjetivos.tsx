import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import ProgresoCircular from "@/components/finanzas/ProgresoCircular";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import { colores } from "@/constants/colores";
import { espaciado, radios } from "@/constants/espaciado";
import { tipografia } from "@/constants/tipografia";
import { useMetas } from "@/hooks/useMetas";
import type { Meta } from "@/tipos/meta";

function porcentajeDe(meta: Meta): number {
  if (
    !Number.isFinite(meta.montoObjetivo) ||
    meta.montoObjetivo <= 0 ||
    !Number.isFinite(meta.montoAhorrado) ||
    meta.montoAhorrado < 0
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.round((meta.montoAhorrado / meta.montoObjetivo) * 1000) / 10,
  );
}

export default function MisObjetivos() {
  const { uid, metas, cargando, error, reintentar } = useMetas();

  const destacadas = metas
    .filter((meta) => meta.estado === "activa")
    .sort((a, b) => porcentajeDe(b) - porcentajeDe(a))
    .slice(0, 2);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Mis objetivos</Text>

      {cargando ? (
        <View style={styles.carga}>
          <ActivityIndicator color={colores.acento} />
          <Text style={styles.nombre}>Cargando tus metas...</Text>
        </View>
      ) : error ? (
        <MensajeError mensaje={error} onReintentar={reintentar} />
      ) : !uid ? (
        <EstadoVacio
          titulo="Inicia sesión"
          mensaje="Necesitas una sesión para consultar tus metas."
          icono="person-outline"
        />
      ) : destacadas.length === 0 ? (
        <EstadoVacio
          titulo="Aún no tienes metas de ahorro"
          mensaje="Crea una meta para seguir tu progreso aquí."
          icono="wallet-outline"
          textoAccion="Crear meta"
          onAccion={() =>
            router.push("/Pestanas/Categorias/Ahorros/Crear-meta")
          }
        />
      ) : (
        <>
          <View style={styles.fila}>
            {destacadas.map((meta) => {
              const porcentaje = porcentajeDe(meta);

              return (
                <TouchableOpacity
                  key={meta.id}
                  activeOpacity={0.8}
                  style={styles.tarjeta}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver meta ${meta.nombre}`}
                  onPress={() =>
                    router.push({
                      pathname: "/Pestanas/Categorias/Ahorros/[idMeta]",
                      params: { idMeta: meta.id },
                    })
                  }
                >
                  <ProgresoCircular
                    porcentaje={porcentaje}
                    tamano={84}
                    grosor={8}
                    colorArco={colores.acento}
                    colorFondo={colores.textoPrincipal}
                  >
                    <Text style={styles.nombre}>
                      {porcentaje.toLocaleString("es-CO")}%
                    </Text>
                  </ProgresoCircular>

                  <Text style={styles.nombre} numberOfLines={1}>
                    {meta.nombre}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.enlace}
            accessibilityRole="button"
            onPress={() =>
              router.push("/Pestanas/Categorias/Ahorros")
            }
          >
            <Text style={styles.textoEnlace}>
              Ver todas mis metas
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginTop: espaciado.lg,
  },
  titulo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
    marginBottom: espaciado.sm + 2,
  },
  fila: {
    flexDirection: "row",
    gap: espaciado.md,
  },
  tarjeta: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colores.fondoClaro,
    borderRadius: radios.tarjeta,
    paddingVertical: espaciado.md,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: espaciado.sm,
  },
  nombre: {
    ...tipografia.etiqueta,
    color: colores.textoPrincipal,
  },
  carga: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 10,
  },
  enlace: {
    alignSelf: "center",
    minHeight: 44,
    justifyContent: "center",
    marginTop: 8,
  },
  textoEnlace: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.acento,
  },
});