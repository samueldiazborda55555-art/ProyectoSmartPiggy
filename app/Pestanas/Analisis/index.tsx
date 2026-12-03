import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PantallaBase from "@/components/disposicion/PantallaBase";
import GraficoIngresosGastos from "@/components/finanzas/GraficoIngresosGastos";
import MisObjetivos from "@/components/finanzas/MisObjetivos";
import PresupuestoMensual from "@/components/finanzas/PresupuestoMensual";
import ResumenSaldo from "@/components/finanzas/ResumenSaldo";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import ControlSegmentado from "@/components/ui/ControlSegmentado";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";

import { colores } from "@/constants/colores";
import { espaciado } from "@/constants/espaciado";
import { tipografia } from "@/constants/tipografia";
import { useAbrirCalendario } from "@/hooks/useAbrirCalendario";
import { useAnalisis } from "@/hooks/useAnalisis";
import { useMovimientos } from "@/hooks/useMovimientos";
import type { PeriodoAnalisis } from "@/utilidades/calcularAnalisis";
import { formatearMoneda } from "@/utilidades/formatearMoneda";
import { calcularResumen } from "@/utilidades/resumenFinanciero";

const OPCIONES_PERIODO: {
  valor: PeriodoAnalisis;
  etiqueta: string;
}[] = [
  { valor: "diario", etiqueta: "diario" },
  { valor: "semanal", etiqueta: "semanal" },
  { valor: "mensual", etiqueta: "mensual" },
  { valor: "anual", etiqueta: "anual" },
];

const DESCRIPCIONES: Record<PeriodoAnalisis, string> = {
  diario: "Últimos 7 días, incluyendo hoy",
  semanal: "Últimas 4 semanas, en bloques de 7 días",
  mensual: "Últimos 6 meses, incluyendo el actual",
  anual: "Últimos 5 años, incluyendo el actual",
};

type PropsTotal = {
  etiqueta: string;
  valor: string;
  colorIcono: string;
  colorValor: string;
  girarIcono?: boolean;
};

function TotalAnalisis({
  etiqueta,
  valor,
  colorIcono,
  colorValor,
  girarIcono = false,
}: PropsTotal) {
  return (
    <View style={styles.totalColumna}>
      <Ionicons
        name="open-outline"
        size={24}
        color={colorIcono}
        style={
          girarIcono
            ? { transform: [{ rotate: "90deg" }] }
            : undefined
        }
      />
      <Text style={styles.etiquetaTotal}>{etiqueta}</Text>
      <Text style={[styles.valorTotal, { color: colorValor }]}>
        {valor}
      </Text>
    </View>
  );
}

export default function Analisis() {
  const abrirCalendario = useAbrirCalendario();
  const insets = useSafeAreaInsets();

  const {
    movimientos,
    cargando,
    error,
    reintentar,
  } = useMovimientos();

  const [periodo, setPeriodo] =
    useState<PeriodoAnalisis>("diario");

  const { barras, totalIngresos, totalGastos } =
    useAnalisis(movimientos, periodo);

  const resumen = calcularResumen(movimientos);
  const hayMovimientos = movimientos.length > 0;

  const hayDatosPeriodo = barras.some(
    (barra) => barra.ingresos > 0 || barra.gastos > 0,
  );

  if (cargando) {
    return <PantallaCarga mensaje="Cargando tu análisis..." />;
  }

  if (error) {
    return (
      <PantallaBase conBarra titulo="Análisis">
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
            { paddingTop: insets.top + espaciado.md },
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

            <TouchableOpacity
              onPress={() => router.push("/Notificaciones")}
              hitSlop={10}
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

          <ResumenSaldo
            saldoTotal={resumen.saldo}
            gastoTotal={resumen.gastoTotal}
          />

          <PresupuestoMensual movimientos={movimientos} />
        </View>
      }
    >
      <AvisoSinConexion />

      <View style={styles.selector}>
        <ControlSegmentado
          opciones={OPCIONES_PERIODO}
          seleccionado={periodo}
          onCambiar={setPeriodo}
        />
      </View>

      <View style={styles.herramientas}>
        <Text style={styles.descripcion}>
          {DESCRIPCIONES[periodo]}
        </Text>

        <View style={styles.acciones}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.botonAccion}
            onPress={() =>
              router.push("/Pestanas/Analisis/Buscar")
            }
            accessibilityRole="button"
            accessibilityLabel="Buscar movimientos"
          >
            <Ionicons
              name="search-outline"
              size={16}
              color={colores.textoClaro}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.botonAccion}
            onPress={() => abrirCalendario()}
            accessibilityRole="button"
            accessibilityLabel="Abrir calendario"
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colores.textoClaro}
            />
          </TouchableOpacity>
        </View>
      </View>

      {!hayMovimientos ? (
        <EstadoVacio
          titulo="Aún no tienes movimientos"
          mensaje="Registra un ingreso o gasto para ver tu análisis."
          icono="bar-chart-outline"
          textoAccion="Agregar ingreso"
          onAccion={() =>
            router.push("/Pestanas/Categorias/Agregar-ingreso")
          }
        />
      ) : !hayDatosPeriodo ? (
        <EstadoVacio
          titulo="No hay movimientos en este periodo"
          mensaje="Selecciona otro rango para consultar tus registros."
          icono="calendar-outline"
        />
      ) : (
        <GraficoIngresosGastos
          titulo="Ingresos y gastos"
          datos={barras}
        />
      )}

      <View style={styles.totales}>
        <TotalAnalisis
          etiqueta="Ingresos del periodo"
          valor={formatearMoneda(totalIngresos)}
          colorIcono={colores.acento}
          colorValor={colores.textoPrincipal}
        />
        <TotalAnalisis
          etiqueta="Gastos del periodo"
          valor={formatearMoneda(totalGastos)}
          colorIcono={colores.azul}
          colorValor={colores.azul}
          girarIcono
        />
      </View>

      <MisObjetivos />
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
    gap: 8,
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
    fontSize: 17,
    flexShrink: 1,
    color: colores.textoPrincipal,
  },
  campana: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colores.mentaClara,
    alignItems: "center",
    justifyContent: "center",
  },
  selector: {
    marginBottom: espaciado.md,
  },
  herramientas: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  descripcion: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: colores.textoPrincipal,
  },
  acciones: {
    flexDirection: "row",
    gap: 6,
  },
  botonAccion: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
  },
  totales: {
    flexDirection: "row",
    marginTop: espaciado.lg,
    gap: 8,
  },
  totalColumna: {
    flex: 1,
    alignItems: "center",
  },
  etiquetaTotal: {
    ...tipografia.pequeno,
    color: colores.textoPrincipal,
    textAlign: "center",
  },
  valorTotal: {
    fontFamily: "Poppins_700Bold",
    fontSize: 16,
    lineHeight: 22,
  },
});