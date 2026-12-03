import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import PresupuestoMensual from "@/components/finanzas/PresupuestoMensual";
import ResumenSaldo from "@/components/finanzas/ResumenSaldo";
import TarjetaMeta from "@/components/finanzas/TarjetaMeta";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";
import { colores } from "@/constants/colores";
import { medidas } from "@/constants/espaciado";
import { useMetas } from "@/hooks/useMetas";
import { useMovimientos } from "@/hooks/useMovimientos";
import { calcularResumen } from "@/utilidades/resumenFinanciero";

export default function PantallaAhorros() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { uid, metas, cargando, error, reintentar } = useMetas();

  const {
    movimientos,
    cargando: cargandoMovimientos,
    error: errorMovimientos,
    reintentar: reintentarMovimientos,
  } = useMovimientos();

  const resumen = calcularResumen(movimientos);

  const metasActivas = metas.filter((meta) => meta.estado === "activa");

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Pestanas/Categorias");
    }
  }

  function abrirCrearMeta() {
    router.push("/Pestanas/Categorias/Ahorros/Crear-meta" as any);
  }

  if (cargando || cargandoMovimientos) {
    return <PantallaCarga mensaje="Cargando tus ahorros..." />;
  }

  const errorActual = error || errorMovimientos;

  if (errorActual) {
    return (
      <PantallaBase
        conBarra
        encabezado={<EncabezadoPantalla titulo="Ahorros" />}
      >
        <AvisoSinConexion />

        <MensajeError
          mensaje={errorActual}
          onReintentar={() => {
            reintentar();
            void reintentarMovimientos();
          }}
        />
      </PantallaBase>
    );
  }

  return (
    <View style={styles.fondo}>
      <View style={styles.pantalla}>
        <View style={[styles.encabezado, { paddingTop: insets.top + 16 }]}>
          <View style={styles.barraTitulo}>
            <Pressable
              style={styles.lado}
              onPress={volver}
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

            <Text style={styles.titulo}>Ahorros</Text>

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

          <ResumenSaldo
            saldoTotal={resumen.saldo}
            gastoTotal={resumen.gastoTotal}
          />

          <PresupuestoMensual movimientos={movimientos} />
        </View>

        <ScrollView
          style={styles.hoja}
          contentContainerStyle={[
            styles.contenido,
            {
              paddingBottom: medidas.alturaBarra + insets.bottom + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <AvisoSinConexion />

          {!uid ? (
            <View style={styles.estadoVacio}>
              <Text style={styles.tituloVacio}>Inicia sesión</Text>

              <Text style={styles.textoVacio}>
                Necesitas una sesión para consultar tus metas.
              </Text>
            </View>
          ) : metasActivas.length === 0 ? (
            <View style={styles.estadoVacio}>
              <View style={styles.iconoVacio}>
                <Ionicons
                  name="wallet-outline"
                  size={32}
                  color={colores.acento}
                />
              </View>

              <Text style={styles.tituloVacio}>
                Aún no tienes metas de ahorro
              </Text>

              <Text style={styles.textoVacio}>
                Crea tu primera meta y empieza a ahorrar para lo que quieres.
              </Text>

              <Pressable
                style={styles.botonCrear}
                onPress={abrirCrearMeta}
                accessibilityRole="button"
                accessibilityLabel="Crear mi primera meta"
              >
                <Ionicons
                  name="add-circle-outline"
                  size={20}
                  color={colores.textoClaro}
                />

                <Text style={styles.textoBoton}>Crear meta</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Pressable
                style={styles.botonCrear}
                onPress={abrirCrearMeta}
                accessibilityRole="button"
                accessibilityLabel="Crear otra meta"
              >
                <Ionicons
                  name="add-circle-outline"
                  size={20}
                  color={colores.textoClaro}
                />

                <Text style={styles.textoBoton}>Crear meta</Text>
              </Pressable>

              <View style={styles.cuadricula}>
                {metasActivas.map((meta, indice) => (
                  <View key={meta.id} style={styles.celda}>
                    <TarjetaMeta
                      meta={meta}
                      seleccionada={indice === 0}
                      alPresionar={() =>
                        router.push({
                          pathname: "/Pestanas/Categorias/Ahorros/[idMeta]",
                          params: {
                            idMeta: meta.id,
                          },
                        })
                      }
                    />
                  </View>
                ))}
              </View>

              <Pressable
                style={styles.botonAgregar}
                onPress={() =>
                  router.push("/Pestanas/Categorias/Ahorros/Agregar-ahorro")
                }
                accessibilityRole="button"
                accessibilityLabel="Agregar ahorros"
              >
                <Text style={styles.textoBoton}>Agregar ahorros</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </View>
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
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
  },
  contenido: {
    paddingHorizontal: 24,
    paddingTop: 32,
    gap: 24,
    flexGrow: 1,
  },
  cuadricula: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  celda: {
    width: "33.33%",
    alignItems: "center",
    marginBottom: 24,
  },
  botonCrear: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    backgroundColor: colores.acento,
  },
  botonAgregar: {
    alignSelf: "center",
    marginTop: "auto",
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 24,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  textoBoton: {
    color: colores.textoClaro,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
  },
  estadoVacio: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 16,
  },
  iconoVacio: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colores.fondoClaro,
    alignItems: "center",
    justifyContent: "center",
  },
  tituloVacio: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  textoVacio: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoEtiqueta,
    textAlign: "center",
  },
});
