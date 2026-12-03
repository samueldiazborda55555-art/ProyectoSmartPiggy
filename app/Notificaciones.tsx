import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PantallaBase from "@/components/disposicion/PantallaBase";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import { colores } from "@/constants/colores";

type NombreIcono = ComponentProps<typeof Ionicons>["name"];

type Notificacion = {
  id: string;
  titulo: string;
  mensaje: string;
  detalle?: string;
  fecha: string;
  icono: NombreIcono;
  destino: "/Pestanas/Inicio" | "/Pestanas/Movimientos";
};

type GrupoNotificaciones = {
  titulo: string;
  notificaciones: Notificacion[];
};

// Clave para esta demostración local.
// Al conectar Firebase, las lecturas deben asociarse al usuario.
const CLAVE_LECTURAS = "@smartpiggy/notificaciones-demo/leidas";

function fechaHace(dias: number, hora: number, minutos: number) {
  const fecha = new Date();

  fecha.setDate(fecha.getDate() - dias);
  fecha.setHours(hora, minutos, 0, 0);

  return fecha.toISOString();
}

// Datos de ejemplo para revisar la pantalla.
// Después se reemplazan por los avisos reales del usuario.
const NOTIFICACIONES: Notificacion[] = [
  {
    id: "demo-presupuesto",
    titulo: "Revisa tu presupuesto",
    mensaje:
      "Consulta cuánto has gastado y cuánto te queda disponible este mes.",
    fecha: fechaHace(0, 9, 0),
    icono: "wallet-outline",
    destino: "/Pestanas/Inicio",
  },
  {
    id: "demo-recordatorio-hoy",
    titulo: "¡No olvides tus movimientos!",
    mensaje:
      "Registrar tus ingresos y gastos te ayuda a conocer mejor tu dinero.",
    fecha: fechaHace(0, 8, 0),
    icono: "notifications-outline",
    destino: "/Pestanas/Movimientos",
  },
  {
    id: "demo-movimiento",
    titulo: "Movimiento registrado",
    mensaje: "Se agregó un gasto a tus movimientos.",
    detalle: "Mercado · Despensa · -$100.000",
    fecha: fechaHace(1, 17, 0),
    icono: "cash-outline",
    destino: "/Pestanas/Movimientos",
  },
  {
    id: "demo-recordatorio-ayer",
    titulo: "Dale un vistazo a tus finanzas",
    mensaje:
      "Revisa tu resumen y mantén al día el control de tus gastos.",
    fecha: fechaHace(1, 10, 30),
    icono: "pie-chart-outline",
    destino: "/Pestanas/Inicio",
  },
  {
    id: "demo-gastos",
    titulo: "Revisa tus gastos",
    mensaje:
      "Identifica en qué estás usando tu dinero para planear mejor tus compras.",
    fecha: fechaHace(3, 15, 0),
    icono: "trending-down-outline",
    destino: "/Pestanas/Movimientos",
  },
];

function agruparNotificaciones(
  notificaciones: Notificacion[]
): GrupoNotificaciones[] {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const ayer = new Date(hoy);
  ayer.setDate(ayer.getDate() - 1);

  const grupos: GrupoNotificaciones[] = [
    { titulo: "Hoy", notificaciones: [] },
    { titulo: "Ayer", notificaciones: [] },
    { titulo: "Anteriores", notificaciones: [] },
  ];

  const ordenadas = [...notificaciones].sort(
    (a, b) =>
      new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  for (const notificacion of ordenadas) {
    const fecha = new Date(notificacion.fecha);
    fecha.setHours(0, 0, 0, 0);

    if (fecha.getTime() === hoy.getTime()) {
      grupos[0].notificaciones.push(notificacion);
    } else if (fecha.getTime() === ayer.getTime()) {
      grupos[1].notificaciones.push(notificacion);
    } else {
      grupos[2].notificaciones.push(notificacion);
    }
  }

  return grupos.filter(
    (grupo) => grupo.notificaciones.length > 0
  );
}

function formatearFecha(valor: string) {
  const fecha = new Date(valor);

  const hora = fecha.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const dia = fecha.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
  });

  return `${hora} · ${dia}`;
}

export default function Notificaciones() {
  const insets = useSafeAreaInsets();

  const [leidas, setLeidas] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [intentoCarga, setIntentoCarga] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargarLecturas() {
      setCargando(true);
      setError(null);

      try {
        const guardado = await AsyncStorage.getItem(
          CLAVE_LECTURAS
        );

        const datos: unknown = guardado
          ? JSON.parse(guardado)
          : [];

        if (
          !Array.isArray(datos) ||
          !datos.every((id) => typeof id === "string")
        ) {
          throw new Error("Lecturas inválidas");
        }

        if (activo) {
          setLeidas(datos);
        }
      } catch {
        if (activo) {
          setError(
            "No pudimos cargar cuáles notificaciones has leído."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void cargarLecturas();

    return () => {
      activo = false;
    };
  }, [intentoCarga]);

  const grupos = agruparNotificaciones(NOTIFICACIONES);

  const pendientes = NOTIFICACIONES.filter(
    (notificacion) => !leidas.includes(notificacion.id)
  ).length;

  async function guardarLecturas(ids: string[]) {
    setGuardando(true);
    setError(null);

    try {
      await AsyncStorage.setItem(
        CLAVE_LECTURAS,
        JSON.stringify(ids)
      );

      setLeidas(ids);
      return true;
    } catch {
      setError(
        "No pudimos guardar la lectura. Inténtalo nuevamente."
      );
      return false;
    } finally {
      setGuardando(false);
    }
  }

  async function abrirNotificacion(
    notificacion: Notificacion
  ) {
    if (guardando) return;

    if (!leidas.includes(notificacion.id)) {
      const guardado = await guardarLecturas([
        ...leidas,
        notificacion.id,
      ]);

      if (!guardado) return;
    }

    router.push(notificacion.destino);
  }

  async function marcarTodasComoLeidas() {
    if (guardando || pendientes === 0) return;

    const ids = Array.from(
      new Set([
        ...leidas,
        ...NOTIFICACIONES.map((notificacion) => notificacion.id),
      ])
    );

    await guardarLecturas(ids);
  }

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Pestanas/Inicio");
    }
  }

  return (
    <PantallaBase
      encabezado={
        <View
          style={[
            styles.encabezado,
            { paddingTop: insets.top + 16 },
          ]}
        >
          <View style={styles.filaEncabezado}>
            <Pressable
              onPress={volver}
              hitSlop={8}
              style={styles.botonVolver}
              accessibilityRole="button"
              accessibilityLabel="Volver"
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={colores.textoPrincipal}
              />
            </Pressable>

            <Text style={styles.titulo}>
              Notificaciones
            </Text>

            <View style={styles.iconoEncabezado}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={colores.textoEtiqueta}
              />
            </View>
          </View>
        </View>
      }
    >
      <AvisoSinConexion />

      {cargando ? (
        <View style={styles.estado}>
          <ActivityIndicator
            size="large"
            color={colores.acento}
          />

          <Text style={styles.textoEstado}>
            Cargando notificaciones...
          </Text>
        </View>
      ) : (
        <>
          {error && (
            <View
              style={styles.avisoError}
              accessibilityLiveRegion="polite"
            >
              <Text style={styles.textoError}>
                {error}
              </Text>

              <Pressable
                onPress={() =>
                  setIntentoCarga((actual) => actual + 1)
                }
                disabled={guardando}
                accessibilityRole="button"
                style={styles.botonReintentar}
              >
                <Text style={styles.textoReintentar}>
                  Reintentar
                </Text>
              </Pressable>
            </View>
          )}

          {NOTIFICACIONES.length === 0 ? (
            <View style={styles.estado}>
              <View style={styles.iconoVacio}>
                <Ionicons
                  name="notifications-off-outline"
                  size={36}
                  color={colores.acento}
                />
              </View>

              <Text style={styles.tituloVacio}>
                Estás al día
              </Text>

              <Text style={styles.textoEstado}>
                Aquí aparecerán tus avisos y recordatorios.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.resumen}>
                <Text style={styles.textoResumen}>
                  {pendientes === 0
                    ? "No tienes avisos sin leer"
                    : `${pendientes} ${
                        pendientes === 1
                          ? "aviso sin leer"
                          : "avisos sin leer"
                      }`}
                </Text>

                {pendientes > 0 && (
                  <Pressable
                    onPress={() => {
                      void marcarTodasComoLeidas();
                    }}
                    disabled={guardando || !!error}
                    accessibilityRole="button"
                    accessibilityState={{
                      disabled: guardando || !!error,
                      busy: guardando,
                    }}
                    style={({ pressed }) => [
                      styles.botonMarcar,
                      pressed && styles.presionado,
                      (guardando || !!error) &&
                        styles.deshabilitado,
                    ]}
                  >
                    <Text style={styles.textoMarcar}>
                      {guardando
                        ? "Guardando..."
                        : "Marcar todas como leídas"}
                    </Text>
                  </Pressable>
                )}
              </View>

              {grupos.map((grupo) => (
                <View
                  key={grupo.titulo}
                  style={styles.grupo}
                >
                  <Text style={styles.tituloGrupo}>
                    {grupo.titulo}
                  </Text>

                  {grupo.notificaciones.map(
                    (notificacion) => {
                      const leida = leidas.includes(
                        notificacion.id
                      );

                      return (
                        <Pressable
                          key={notificacion.id}
                          onPress={() => {
                            void abrirNotificacion(
                              notificacion
                            );
                          }}
                          disabled={guardando || !!error}
                          accessibilityRole="button"
                          accessibilityLabel={`${
                            leida ? "Leída" : "Sin leer"
                          }. ${notificacion.titulo}. ${
                            notificacion.mensaje
                          }`}
                          style={({ pressed }) => [
                            styles.notificacion,
                            pressed && styles.presionado,
                          ]}
                        >
                          <View style={styles.filaAviso}>
                            <View
                              style={[
                                styles.iconoAviso,
                                leida &&
                                  styles.iconoAvisoLeido,
                              ]}
                            >
                              <Ionicons
                                name={notificacion.icono}
                                size={23}
                                color={colores.textoEtiqueta}
                              />
                            </View>

                            <View style={styles.contenidoAviso}>
                              <View style={styles.filaTitulo}>
                                <Text
                                  style={[
                                    styles.tituloAviso,
                                    !leida &&
                                      styles.tituloSinLeer,
                                  ]}
                                >
                                  {notificacion.titulo}
                                </Text>

                                {!leida && (
                                  <View
                                    style={styles.puntoSinLeer}
                                  />
                                )}
                              </View>

                              <Text style={styles.mensajeAviso}>
                                {notificacion.mensaje}
                              </Text>

                              {!!notificacion.detalle && (
                                <Text style={styles.detalleAviso}>
                                  {notificacion.detalle}
                                </Text>
                              )}
                            </View>
                          </View>

                          <Text style={styles.fechaAviso}>
                            {formatearFecha(
                              notificacion.fecha
                            )}
                          </Text>
                        </Pressable>
                      );
                    }
                  )}
                </View>
              ))}
            </>
          )}
        </>
      )}
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  encabezado: {
    backgroundColor: colores.fondo,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },

  filaEncabezado: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  botonVolver: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  titulo: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 18,
    color: colores.textoPrincipal,
    textAlign: "center",
  },

  iconoEncabezado: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },

  resumen: {
    marginBottom: 24,
    gap: 4,
  },

  textoResumen: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: colores.textoEtiqueta,
  },

  botonMarcar: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
  },

  textoMarcar: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 12,
    color: colores.acento,
  },

  grupo: {
    marginBottom: 22,
  },

  tituloGrupo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: colores.textoEtiqueta,
    marginBottom: 6,
  },

  notificacion: {
    paddingTop: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colores.mentaApagada,
  },

  filaAviso: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  iconoAviso: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colores.menta,
    alignItems: "center",
    justifyContent: "center",
  },

  iconoAvisoLeido: {
    backgroundColor: colores.mentaClara,
  },

  contenidoAviso: {
    flex: 1,
  },

  filaTitulo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  tituloAviso: {
    flex: 1,
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: colores.textoPrincipal,
  },

  tituloSinLeer: {
    fontFamily: "Poppins_600SemiBold",
  },

  puntoSinLeer: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colores.acento,
  },

  mensajeAviso: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 18,
    color: colores.textoEtiqueta,
    marginTop: 3,
  },

  detalleAviso: {
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    lineHeight: 17,
    color: colores.azul,
    marginTop: 4,
  },

  fechaAviso: {
    fontFamily: "Poppins_400Regular",
    fontSize: 10,
    color: colores.azul,
    textAlign: "right",
    marginTop: 10,
  },

  estado: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 280,
    gap: 16,
  },

  iconoVacio: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },

  tituloVacio: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 18,
    color: colores.textoEtiqueta,
  },

  textoEstado: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoEtiqueta,
    textAlign: "center",
  },

  avisoError: {
    backgroundColor: colores.fondoClaro,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },

  textoError: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 18,
    color: colores.error,
  },

  botonReintentar: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
  },

  textoReintentar: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 12,
    color: colores.acento,
  },

  presionado: {
    opacity: 0.7,
  },

  deshabilitado: {
    opacity: 0.5,
  },
});