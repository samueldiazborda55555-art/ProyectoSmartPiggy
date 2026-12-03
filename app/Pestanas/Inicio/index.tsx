import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PantallaBase from "@/components/disposicion/PantallaBase";
import ListaMovimientos from "@/components/finanzas/ListaMovimientos";
import PresupuestoMensual from "@/components/finanzas/PresupuestoMensual";
import ProgresoCircular from "@/components/finanzas/ProgresoCircular";
import ResumenSaldo from "@/components/finanzas/ResumenSaldo";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import ControlSegmentado from "@/components/ui/ControlSegmentado";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";

import { colores } from "@/constants/colores";
import { espaciado, radios } from "@/constants/espaciado";
import { tipografia } from "@/constants/tipografia";
import { useMetas } from "@/hooks/useMetas";
import { useMovimientos } from "@/hooks/useMovimientos";
import { formatearMoneda } from "@/utilidades/formatearMoneda";
import type { Periodo } from "@/utilidades/resumenFinanciero";
import {
  calcularResumen,
  filtrarPorPeriodo,
} from "@/utilidades/resumenFinanciero";

const OPCIONES_PERIODO: {
  valor: Periodo;
  etiqueta: string;
}[] = [
  { valor: "diario", etiqueta: "diario" },
  { valor: "semanal", etiqueta: "semanal" },
  { valor: "mensual", etiqueta: "mensual" },
];

type PropsFilaEstadistica = {
  icono: React.ComponentProps<typeof Ionicons>["name"];
  etiqueta: string;
  valor: string;
};

function FilaEstadistica({
  icono,
  etiqueta,
  valor,
}: PropsFilaEstadistica) {
  return (
    <View style={styles.filaEstadistica}>
      <Ionicons
        name={icono}
        size={26}
        color={colores.textoPrincipal}
      />

      <View style={styles.textosEstadistica}>
        <Text style={styles.etiquetaEstadistica}>
          {etiqueta}
        </Text>

        <Text style={styles.valorEstadistica}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

export default function Inicio() {
  const insets = useSafeAreaInsets();

  const {
    movimientos,
    cargando,
    error,
    reintentar,
  } = useMovimientos();

  const {
    metas,
    cargando: cargandoMetas,
    error: errorMetas,
    reintentar: reintentarMetas,
  } = useMetas();

  const [periodo, setPeriodo] = useState<Periodo>("mensual");

  const hayMovimientos = movimientos.length > 0;
  const resumen = calcularResumen(movimientos);
  const visibles = filtrarPorPeriodo(movimientos, periodo);

  const metasActivas = metas.filter(
    (meta) =>
      meta.estado === "activa" &&
      Number.isFinite(meta.montoObjetivo) &&
      meta.montoObjetivo > 0 &&
      Number.isFinite(meta.montoAhorrado) &&
      meta.montoAhorrado >= 0,
  );

  const totalObjetivos = metasActivas.reduce(
    (total, meta) => total + meta.montoObjetivo,
    0,
  );

  const totalAhorrado = metasActivas.reduce(
    (total, meta) => total + meta.montoAhorrado,
    0,
  );

  const porcentajeMeta =
    totalObjetivos > 0
      ? Math.min(
          100,
          Math.round(
            (totalAhorrado / totalObjetivos) * 1000,
          ) / 10,
        )
      : 0;

  const textoPorcentajeMeta =
    cargandoMetas || errorMetas
      ? "—"
      : `${porcentajeMeta.toLocaleString("es-CO")}%`;

  if (cargando) {
    return (
      <PantallaCarga mensaje="Cargando tus movimientos..." />
    );
  }

  if (error) {
    return (
      <PantallaBase conBarra titulo="Inicio">
        <AvisoSinConexion />

        <MensajeError
          mensaje={error}
          onReintentar={() => {
            void reintentar();
          }}
        />
      </PantallaBase>
    );
  }

  return (
    <PantallaBase
      conBarra
      encabezado={
        <View
          style={[
            styles.zonaSuperior,
            {
              paddingTop: insets.top + espaciado.md,
            },
          ]}
        >
          <View style={styles.cabecera}>
            <View style={styles.saludo}>
              <View style={styles.avatar}>
                <Ionicons
                  name="person"
                  size={20}
                  color={colores.secundario}
                />
              </View>

              <Text style={styles.textoSaludo}>
                Hola, Bienvenido
              </Text>
            </View>

            <View style={styles.accionesCabecera}>
              <TouchableOpacity
                onPress={() => router.push("/Premium/Chat")}
                activeOpacity={0.8}
                hitSlop={6}
                style={styles.botonChat}
                accessibilityRole="button"
                accessibilityLabel="Abrir chat AlcancIA"
              >
                <Image
                  source={require(
                    "../../../assets/images/icono-chat.png"
                  )}
                  style={styles.imagenChat}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push("/Notificaciones")}
                activeOpacity={0.8}
                hitSlop={6}
                style={styles.campana}
                accessibilityRole="button"
                accessibilityLabel="Ver notificaciones"
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={colores.textoEtiqueta}
                />
              </TouchableOpacity>
            </View>
          </View>

          <ResumenSaldo
            saldoTotal={resumen.saldo}
            gastoTotal={resumen.gastoTotal}
          />

          <PresupuestoMensual
            movimientos={movimientos}
            editable
          />
        </View>
      }
    >
      <AvisoSinConexion />

      <View style={styles.tarjeta}>
        <TouchableOpacity
          style={styles.metas}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Ver mis metas de ahorro"
          onPress={() =>
            router.push("/Pestanas/Categorias/Ahorros")
          }
        >
          <ProgresoCircular
            porcentaje={
              cargandoMetas || errorMetas
                ? 0
                : porcentajeMeta
            }
            tamano={64}
            colorArco={colores.acento}
            colorFondo={colores.textoPrincipal}
          >
            <Text style={styles.porcentajeMeta}>
              {textoPorcentajeMeta}
            </Text>
          </ProgresoCircular>

          <Text style={styles.etiquetaMetas}>
            {cargandoMetas
              ? "Cargando metas..."
              : errorMetas
                ? "Error al cargar metas"
                : metasActivas.length === 0
                  ? "Crea tu primera meta"
                  : "Ahorro en\nmetas"}
          </Text>
        </TouchableOpacity>

        <View style={styles.divisorVertical} />

        <View style={styles.estadisticas}>
          <FilaEstadistica
            icono="cash-outline"
            etiqueta="Ingresos de la semana pasada"
            valor={formatearMoneda(resumen.ingresosSemana)}
          />

          <View style={styles.divisorHorizontal} />

          <FilaEstadistica
            icono="restaurant-outline"
            etiqueta="Comida de la semana pasada"
            valor={`-${formatearMoneda(
              resumen.comidaSemana,
            )}`}
          />
        </View>
      </View>

      {!!errorMetas && (
        <MensajeError
          mensaje={errorMetas}
          onReintentar={reintentarMetas}
        />
      )}

      <TouchableOpacity
        style={styles.botonAgregarIngreso}
        activeOpacity={0.8}
        onPress={() =>
          router.push(
            "/Pestanas/Categorias/Agregar-ingreso",
          )
        }
        accessibilityRole="button"
        accessibilityLabel="Agregar ingresos"
      >
        <Ionicons
          name="add-circle"
          size={21}
          color={colores.textoClaro}
        />

        <Text style={styles.textoAgregarIngreso}>
          Agregar ingresos
        </Text>
      </TouchableOpacity>

      <View style={styles.selector}>
        <ControlSegmentado
          opciones={OPCIONES_PERIODO}
          seleccionado={periodo}
          onCambiar={setPeriodo}
        />
      </View>

      {!hayMovimientos ? (
        <EstadoVacio
          titulo="Aún no tienes movimientos"
          mensaje="Registra tu primer ingreso o gasto para ver el resumen de tu dinero."
          icono="wallet-outline"
        />
      ) : visibles.length === 0 ? (
        <EstadoVacio
          titulo="No hay movimientos en este periodo"
          mensaje="Selecciona otro periodo para consultar tus registros."
          icono="calendar-outline"
        />
      ) : (
        <ListaMovimientos
          movimientos={visibles}
          variante="inicio"
          agruparPorMes={false}
        />
      )}
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  zonaSuperior: {
    backgroundColor: colores.fondo,
    paddingHorizontal: espaciado.lg,
    paddingBottom: espaciado.xl,
    gap: espaciado.md,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espaciado.sm,
  },
  saludo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.sm + 2,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colores.secundario,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  textoSaludo: {
    ...tipografia.subtitulo,
    flexShrink: 1,
    fontSize: 17,
    color: colores.textoPrincipal,
  },
  accionesCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.sm,
  },
  botonChat: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  imagenChat: {
    width: 35,
    height: 35,
  },
  campana: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  tarjeta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colores.fondoClaro,
    borderRadius: radios.tarjeta,
    padding: espaciado.md,
  },
  metas: {
    alignItems: "center",
    width: 92,
  },
  porcentajeMeta: {
    ...tipografia.etiqueta,
    color: colores.textoPrincipal,
  },
  etiquetaMetas: {
    ...tipografia.pequeno,
    color: colores.textoPrincipal,
    textAlign: "center",
    marginTop: espaciado.xs,
  },
  divisorVertical: {
    width: 1.5,
    alignSelf: "stretch",
    backgroundColor: colores.textoPrincipal,
    marginHorizontal: espaciado.md - 4,
  },
  estadisticas: {
    flex: 1,
  },
  divisorHorizontal: {
    height: 1.5,
    backgroundColor: colores.textoPrincipal,
    marginVertical: espaciado.sm,
  },
  filaEstadistica: {
    flexDirection: "row",
    alignItems: "center",
    gap: espaciado.sm,
  },
  textosEstadistica: {
    flex: 1,
  },
  etiquetaEstadistica: {
    ...tipografia.pequeno,
    fontSize: 11,
    lineHeight: 14,
    color: colores.textoPrincipal,
  },
  valorEstadistica: {
    fontFamily: "Poppins_700Bold",
    fontSize: 14,
    color: colores.textoPrincipal,
  },
  botonAgregarIngreso: {
    width: "100%",
    minHeight: 44,
    backgroundColor: colores.acento,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: espaciado.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  textoAgregarIngreso: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: colores.textoClaro,
  },
  selector: {
    marginTop: espaciado.md,
    marginBottom: espaciado.sm,
  },
});