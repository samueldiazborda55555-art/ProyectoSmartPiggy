import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { type ComponentProps, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import ProgresoCircular from "@/components/finanzas/ProgresoCircular";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";
import { colores } from "@/constants/colores";
import { useAbrirCalendario } from "@/hooks/useAbrirCalendario";
import { useMetas } from "@/hooks/useMetas";
import { escucharAportes } from "@/servicios/servicioMetas";
import type { Aporte } from "@/tipos/meta";
import { MESES } from "@/utilidades/calendario";
import { formatearFechaHora } from "@/utilidades/formatearFecha";
import { formatearMoneda } from "@/utilidades/formatearMoneda";

type NombreIcono = ComponentProps<typeof MaterialCommunityIcons>["name"];

type GrupoAportes = {
  clave: string;
  titulo: string;
  anio: number;
  mes: number;
  items: Aporte[];
};

type Historial = {
  uid: string;
  metaId: string;
  intento: number;
  aportes: Aporte[];
  error: string | null;
};

const SIN_APORTES: Aporte[] = [];

function agruparPorMes(aportes: Aporte[]): GrupoAportes[] {
  const ordenados = [...aportes].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  );

  const grupos = new Map<string, GrupoAportes>();

  for (const aporte of ordenados) {
    const fecha = new Date(aporte.fecha);
    const anio = fecha.getFullYear();
    const mes = fecha.getMonth();
    const clave = `${anio}-${mes}`;

    let grupo = grupos.get(clave);

    if (!grupo) {
      grupo = {
        clave,
        titulo: `${MESES[mes]} ${anio}`,
        anio,
        mes,
        items: [],
      };

      grupos.set(clave, grupo);
    }

    grupo.items.push(aporte);
  }

  return Array.from(grupos.values());
}

export default function DetalleMeta() {
  const router = useRouter();
  const abrirCalendario = useAbrirCalendario();

  const parametros = useLocalSearchParams<{
    idMeta?: string | string[];
  }>();

  const idMeta = Array.isArray(parametros.idMeta)
    ? parametros.idMeta[0]
    : parametros.idMeta;

  const { uid, metas, cargando, error, reintentar } = useMetas();

  const meta = metas.find((opcion) => opcion.id === idMeta);

  const metaId = meta?.id;

  const [intentoHistorial, setIntentoHistorial] = useState(0);

  const [historial, setHistorial] = useState<Historial>();

  useEffect(() => {
    if (!uid || !metaId) return;

    let activo = true;
    let cancelar: (() => void) | undefined;

    function registrarError(fallo: unknown) {
      if (!activo) return;

      console.error("Error al cargar los aportes:", fallo);

      setHistorial({
        uid: uid!,
        metaId: metaId!,
        intento: intentoHistorial,
        aportes: SIN_APORTES,
        error:
          "No pudimos cargar los aportes de esta meta. Inténtalo nuevamente.",
      });
    }

    try {
      cancelar = escucharAportes(
        uid,
        metaId,
        (aportes) => {
          if (!activo) return;

          setHistorial({
            uid,
            metaId,
            intento: intentoHistorial,
            aportes,
            error: null,
          });
        },
        registrarError,
      );
    } catch (fallo) {
      registrarError(fallo);
    }

    return () => {
      activo = false;
      cancelar?.();
    };
  }, [uid, metaId, intentoHistorial]);

  const historialActual =
    historial &&
    historial.uid === uid &&
    historial.metaId === metaId &&
    historial.intento === intentoHistorial
      ? historial
      : undefined;

  const aportes = historialActual?.aportes ?? SIN_APORTES;

  const cargandoAportes = !!uid && !!metaId && !historialActual;

  const grupos = useMemo(() => agruparPorMes(aportes), [aportes]);

  if (cargando) {
    return <PantallaCarga mensaje="Cargando tu meta..." />;
  }

  if (error) {
    return (
      <PantallaBase
        conBarra
        encabezado={<EncabezadoPantalla titulo="Meta de ahorro" />}
      >
        <AvisoSinConexion />

        <MensajeError mensaje={error} onReintentar={reintentar} />
      </PantallaBase>
    );
  }

  if (!meta) {
    return (
      <PantallaBase
        conBarra
        encabezado={<EncabezadoPantalla titulo="Meta de ahorro" />}
      >
        <Text style={styles.mensaje}>
          No encontramos esta meta en tu cuenta.
        </Text>

        <Pressable
          style={styles.botonAgregar}
          onPress={() => router.replace("/Pestanas/Categorias/Ahorros")}
          accessibilityRole="button"
        >
          <Text style={styles.textoBotonAgregar}>Volver a Ahorros</Text>
        </Pressable>
      </PantallaBase>
    );
  }

  const objetivoValido = meta.montoObjetivo > 0;

  const porcentaje = objetivoValido
    ? Math.max(
        0,
        Math.min(100, (meta.montoAhorrado / meta.montoObjetivo) * 100),
      )
    : 0;

  const textoPorcentaje =
    porcentaje > 0 && porcentaje < 1
      ? porcentaje.toFixed(1)
      : String(Math.round(porcentaje));

  const metaCompleta =
    objetivoValido && meta.montoAhorrado >= meta.montoObjetivo;

  const puedeAgregar = meta.estado === "activa";

  const mensajeProgreso = !objetivoValido
    ? "Define un monto objetivo para calcular el progreso."
    : metaCompleta
      ? "¡Completaste tu meta de ahorro!"
      : `Te faltan ${formatearMoneda(
          meta.montoObjetivo - meta.montoAhorrado,
        )} para alcanzar tu meta.`;

  return (
    <PantallaBase
      conBarra
      encabezado={<EncabezadoPantalla titulo={meta.nombre} />}
    >
      <AvisoSinConexion />

      <View style={styles.resumen}>
        <View style={styles.textos}>
          <View style={styles.etiquetaFila}>
            <Ionicons
              name="wallet-outline"
              size={14}
              color={colores.textoEtiqueta}
            />

            <Text style={styles.etiqueta}>Meta</Text>
          </View>

          <Text style={styles.monto} numberOfLines={1} adjustsFontSizeToFit>
            {formatearMoneda(meta.montoObjetivo)}
          </Text>

          <View style={styles.etiquetaAhorrado}>
            <Ionicons
              name="wallet-outline"
              size={14}
              color={colores.textoEtiqueta}
            />

            <Text style={styles.etiqueta}>Cantidad ahorrada</Text>
          </View>

          <Text
            style={[styles.monto, { color: colores.acento }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatearMoneda(meta.montoAhorrado)}
          </Text>
        </View>

        <View style={styles.cuadro}>
          <ProgresoCircular
            porcentaje={porcentaje}
            tamano={96}
            grosor={4}
            colorArco={colores.azul}
            colorFondo={colores.textoClaro}
          >
            <MaterialCommunityIcons
              name={meta.icono as NombreIcono}
              size={38}
              color={colores.textoClaro}
            />
          </ProgresoCircular>

          <Text style={styles.nombreCuadro}>{meta.nombre}</Text>
        </View>
      </View>

      <View style={styles.barra}>
        <View style={[styles.barraRelleno, { width: `${porcentaje}%` }]} />

        <Text style={styles.barraTexto}>{textoPorcentaje}%</Text>

        <Text style={styles.barraTexto}>
          {formatearMoneda(meta.montoObjetivo)}
        </Text>
      </View>

      <Text style={styles.mensaje}>{mensajeProgreso}</Text>

      <Text style={styles.tituloHistorial}>Tus aportes</Text>

      {cargandoAportes ? (
        <View style={styles.estado}>
          <ActivityIndicator size="small" color={colores.acento} />

          <Text style={styles.mensaje}>Cargando aportes...</Text>
        </View>
      ) : historialActual?.error ? (
        <MensajeError
          mensaje={historialActual.error}
          onReintentar={() => setIntentoHistorial((actual) => actual + 1)}
        />
      ) : aportes.length === 0 ? (
        <EstadoVacio
  titulo="Esta meta aún no tiene aportes"
  mensaje="Registra tu primer aporte con el botón Agregar ahorros para empezar a avanzar hacia tu meta."
  icono="wallet-outline"
/>
      ) : (
        grupos.map((grupo) => (
          <View key={grupo.clave} style={styles.grupo}>
            <View style={styles.mesFila}>
              <Text style={styles.mes}>{grupo.titulo}</Text>

              <Pressable
                style={styles.calendario}
                hitSlop={8}
                onPress={() => abrirCalendario(grupo.anio, grupo.mes)}
                accessibilityRole="button"
                accessibilityLabel={`Abrir calendario de ${grupo.titulo}`}
              >
                <Ionicons
                  name="calendar-outline"
                  size={16}
                  color={colores.textoClaro}
                />
              </Pressable>
            </View>

            {grupo.items.map((aporte) => (
              <View key={aporte.id} style={styles.fila}>
                <View style={styles.iconoCaja}>
                  <MaterialCommunityIcons
                    name={meta.icono as NombreIcono}
                    size={22}
                    color={colores.textoClaro}
                  />
                </View>

                <View style={styles.datos}>
                  <Text style={styles.nombreAporte}>Ahorro {meta.nombre}</Text>

                  <Text style={styles.fecha}>
                    {formatearFechaHora(aporte.fecha)}
                  </Text>
                </View>

                <Text style={styles.montoAporte}>
                  {formatearMoneda(aporte.monto)}
                </Text>
              </View>
            ))}
          </View>
        ))
      )}

      {!puedeAgregar && (
        <Text style={styles.mensaje}>
          Esta meta no está activa para recibir aportes.
        </Text>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.botonAgregar,
          pressed && styles.presionado,
          !puedeAgregar && styles.deshabilitado,
        ]}
        disabled={!puedeAgregar}
        onPress={() =>
          router.push({
            pathname: "/Pestanas/Categorias/Ahorros/Agregar-ahorro",
            params: { idMeta: meta.id },
          })
        }
        accessibilityRole="button"
        accessibilityState={{
          disabled: !puedeAgregar,
        }}
      >
        <Text style={styles.textoBotonAgregar}>Agregar ahorros</Text>
      </Pressable>
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  resumen: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  textos: {
    flex: 1,
    minWidth: 0,
  },
  etiquetaFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  etiquetaAhorrado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 16,
  },
  etiqueta: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: colores.textoEtiqueta,
  },
  monto: {
    fontFamily: "Poppins_700Bold",
    fontSize: 21,
    color: colores.textoPrincipal,
    marginTop: 4,
  },
  cuadro: {
    width: 126,
    minHeight: 140,
    borderRadius: 28,
    backgroundColor: colores.azulClaro,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 10,
  },
  nombreCuadro: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 11,
    color: colores.textoClaro,
    textAlign: "center",
  },
  barra: {
    height: 22,
    borderRadius: 11,
    backgroundColor: colores.acento,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    overflow: "hidden",
  },
  barraRelleno: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colores.textoEtiqueta,
  },
  barraTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 10,
    color: colores.textoClaro,
  },
  mensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 19,
    color: colores.textoPrincipal,
    textAlign: "center",
    marginTop: 12,
  },
  tituloHistorial: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: colores.textoPrincipal,
    marginTop: 28,
    marginBottom: 16,
  },
  estado: {
    alignItems: "center",
    paddingVertical: 16,
  },
  grupo: {
    gap: 14,
    marginBottom: 24,
  },
  mesFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  mes: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  calendario: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconoCaja: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colores.azulClaro,
    alignItems: "center",
    justifyContent: "center",
  },
  datos: {
    flex: 1,
  },
  nombreAporte: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: colores.textoPrincipal,
  },
  fecha: {
    fontFamily: "Poppins_400Regular",
    fontSize: 10,
    color: colores.textoPrincipal,
    marginTop: 3,
  },
  montoAporte: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 12,
    color: colores.textoPrincipal,
    textAlign: "right",
  },
  botonAgregar: {
    alignSelf: "center",
    minHeight: 44,
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 24,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  textoBotonAgregar: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.textoClaro,
  },
  presionado: {
    opacity: 0.75,
  },
  deshabilitado: {
    opacity: 0.5,
  },
});
