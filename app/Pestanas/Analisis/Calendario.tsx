import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import CalendarioMensual from "@/components/finanzas/CalendarioMensual";
import GraficoCircularCategorias from "@/components/finanzas/GraficoCircularCategorias";
import ListaMovimientos from "@/components/finanzas/ListaMovimientos";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";

import { colores } from "@/constants/colores";
import { espaciado } from "@/constants/espaciado";
import { useCategorias } from "@/hooks/useCategorias";
import { useMetas } from "@/hooks/useMetas";
import { useMovimientos } from "@/hooks/useMovimientos";
import { escucharAportes } from "@/servicios/servicioMetas";
import type { Aporte } from "@/tipos/meta";
import {
  diasConMovimientos,
  movimientosDelDia,
} from "@/utilidades/calendario";
import { formatearFechaHora } from "@/utilidades/formatearFecha";
import { formatearMoneda } from "@/utilidades/formatearMoneda";

type Vista = "movimientos" | "categorias";

type Historial = {
  uid: string;
  idMeta: string;
  intento: number;
  aportes: Aporte[];
  error: string | null;
};

function primerValor(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

export default function Calendario() {
  const parametros = useLocalSearchParams<{
    anio?: string | string[];
    mes?: string | string[];
    idCategoria?: string | string[];
    idMeta?: string | string[];
  }>();

  const idMeta = primerValor(parametros.idMeta);
  const idCategoria = primerValor(parametros.idCategoria);

  const anioParam = primerValor(parametros.anio);
  const mesParam = primerValor(parametros.mes);

  const anioNumero = Number(anioParam);
  const mesNumero = Number(mesParam);

  const fechaRecibidaValida =
    anioParam !== undefined &&
    mesParam !== undefined &&
    Number.isInteger(anioNumero) &&
    Number.isInteger(mesNumero) &&
    anioNumero >= 100 &&
    anioNumero <= 9999 &&
    mesNumero >= 0 &&
    mesNumero <= 11;

  const hoy = new Date();

  const anioInicial = fechaRecibidaValida
    ? anioNumero
    : hoy.getFullYear();

  const mesInicial = fechaRecibidaValida
    ? mesNumero
    : hoy.getMonth();

  const [anio, setAnio] = useState(anioInicial);
  const [mes, setMes] = useState(mesInicial);
  const [dia, setDia] = useState<number | null>(
    fechaRecibidaValida ? null : hoy.getDate(),
  );
  const [vista, setVista] = useState<Vista>("movimientos");
  const [intento, setIntento] = useState(0);
  const [historial, setHistorial] = useState<Historial>();

  const {
    movimientos,
    cargando,
    error,
    reintentar,
  } = useMovimientos();

  const {
    uid,
    metas,
    cargando: cargandoMetas,
    error: errorMetas,
    reintentar: reintentarMetas,
  } = useMetas();

  const {
    categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    reintentar: reintentarCategorias,
  } = useCategorias();

  const meta = metas.find((opcion) => opcion.id === idMeta);
  const metaId = meta?.id;

  const categoria = categorias.find(
    (opcion) => opcion.id === idCategoria,
  );

  // Actualiza la selección si se abre con otros parámetros.
  useEffect(() => {
    setAnio(anioInicial);
    setMes(mesInicial);
    setDia(fechaRecibidaValida ? null : new Date().getDate());
    setVista("movimientos");
  }, [
    anioInicial,
    mesInicial,
    fechaRecibidaValida,
    idMeta,
    idCategoria,
  ]);

  useEffect(() => {
    if (!uid || !metaId) return;

    let activo = true;
    let cancelar: (() => void) | undefined;

    function registrarError(fallo: unknown) {
      if (!activo) return;

      console.error("Error al cargar aportes del calendario:", fallo);

      setHistorial({
        uid: uid!,
        idMeta: metaId!,
        intento,
        aportes: [],
        error: "No pudimos cargar los aportes de esta meta.",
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
            idMeta: metaId,
            intento,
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
  }, [uid, metaId, intento]);

  const historialActual =
    historial?.uid === uid &&
    historial?.idMeta === metaId &&
    historial?.intento === intento
      ? historial
      : undefined;

  const aportes = historialActual?.aportes ?? [];

  const movimientosContexto = idCategoria
    ? movimientos.filter(
        (movimiento) => movimiento.categoriaId === idCategoria,
      )
    : movimientos;

  const diasMarcados = idMeta
    ? new Set(
        aportes
          .map((aporte) => new Date(aporte.fecha))
          .filter(
            (fecha) =>
              fecha.getFullYear() === anio &&
              fecha.getMonth() === mes,
          )
          .map((fecha) => fecha.getDate()),
      )
    : diasConMovimientos(movimientosContexto, anio, mes);

  const delDia =
    dia === null
      ? []
      : movimientosDelDia(
          movimientosContexto,
          anio,
          mes,
          dia,
        );

  const aportesDelDia = aportes
    .filter((aporte) => {
      const fecha = new Date(aporte.fecha);

      return (
        dia !== null &&
        fecha.getFullYear() === anio &&
        fecha.getMonth() === mes &&
        fecha.getDate() === dia
      );
    })
    .sort(
      (a, b) =>
        new Date(b.fecha).getTime() -
        new Date(a.fecha).getTime(),
    );

  const cargandoContexto = idMeta
    ? cargandoMetas ||
      (!!uid && !!metaId && !historialActual)
    : cargando || (!!idCategoria && cargandoCategorias);

  const errorContexto = idMeta
    ? errorMetas || historialActual?.error
    : error || (idCategoria ? errorCategorias : null);

  function reintentarContexto() {
    if (idMeta) {
      reintentarMetas();
      setIntento((actual) => actual + 1);
    } else {
      void reintentar();
      if (idCategoria) reintentarCategorias();
    }
  }

  function cambiarMes(nuevoMes: number) {
    setMes(nuevoMes);
    setDia(null);
  }

  function cambiarAnio(nuevoAnio: number) {
    setAnio(nuevoAnio);
    setDia(null);
  }

  if (cargandoContexto) {
    return <PantallaCarga mensaje="Cargando calendario..." />;
  }

  if (errorContexto) {
    return (
      <PantallaBase
        conBarra
        encabezado={<EncabezadoPantalla titulo="Calendario" />}
      >
        <AvisoSinConexion />
        <MensajeError
          mensaje={errorContexto}
          onReintentar={reintentarContexto}
        />
      </PantallaBase>
    );
  }

  const contextoNoDisponible =
    !uid ||
    (!!idMeta && !meta) ||
    (!idMeta && !!idCategoria && !categoria);

  if (contextoNoDisponible) {
    return (
      <PantallaBase
        conBarra
        encabezado={<EncabezadoPantalla titulo="Calendario" />}
      >
        <EstadoVacio
          titulo="Calendario no disponible"
          mensaje="Inicia sesión y comprueba que la categoría o meta siga disponible en tu cuenta."
          icono="calendar-outline"
        />
      </PantallaBase>
    );
  }

  return (
    <PantallaBase
      conBarra
      encabezado={<EncabezadoPantalla titulo="Calendario" />}
    >
      <AvisoSinConexion />

      {!!(meta || categoria) && (
        <Text style={styles.contexto}>
          {meta
            ? `Aportes de ${meta.nombre}`
            : `Movimientos de ${categoria?.nombre}`}
        </Text>
      )}

      <CalendarioMensual
        anio={anio}
        mes={mes}
        diaSeleccionado={dia}
        diasConMovimientos={diasMarcados}
        onCambiarMes={cambiarMes}
        onCambiarAnio={cambiarAnio}
        onSeleccionarDia={setDia}
      />

      {!idMeta && (
        <View style={styles.botones}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.boton,
              vista === "movimientos" && styles.botonActivo,
            ]}
            onPress={() => setVista("movimientos")}
            accessibilityRole="button"
            accessibilityState={{
              selected: vista === "movimientos",
            }}
          >
            <Text
              style={[
                styles.textoBoton,
                vista === "movimientos" &&
                  styles.textoBotonActivo,
              ]}
            >
              Movimientos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.boton,
              vista === "categorias" && styles.botonActivo,
            ]}
            onPress={() => setVista("categorias")}
            accessibilityRole="button"
            accessibilityState={{
              selected: vista === "categorias",
            }}
          >
            <Text
              style={[
                styles.textoBoton,
                vista === "categorias" &&
                  styles.textoBotonActivo,
              ]}
            >
              Categorías
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {!idMeta && vista === "categorias" ? (
        <View style={styles.pastel}>
          <Text style={styles.contexto}>
            Gastos del mes seleccionado
          </Text>
          <GraficoCircularCategorias
            movimientos={movimientosContexto}
            fecha={new Date(anio, mes, 1)}
          />
        </View>
      ) : dia === null ? (
        <EstadoVacio
          titulo="Selecciona un día"
          mensaje={
            idMeta
              ? "Los puntos indican los días con aportes a esta meta."
              : "Los puntos indican los días con movimientos."
          }
          icono="calendar-outline"
        />
      ) : idMeta ? (
        aportesDelDia.length === 0 ? (
          <EstadoVacio
            titulo="No hay aportes este día"
            mensaje="Selecciona otro día para consultar los aportes de esta meta."
            icono="wallet-outline"
          />
        ) : (
          aportesDelDia.map((aporte) => (
            <View key={aporte.id} style={styles.aporte}>
              <View style={styles.datos}>
                <Text style={styles.nombre}>
                  Ahorro {meta?.nombre}
                </Text>
                <Text style={styles.fecha}>
                  {formatearFechaHora(aporte.fecha)}
                </Text>
              </View>
              <Text style={styles.monto}>
                {formatearMoneda(aporte.monto)}
              </Text>
            </View>
          ))
        )
      ) : delDia.length === 0 ? (
        <EstadoVacio
          titulo="No hay movimientos este día"
          mensaje="Selecciona otro día para consultar tus registros."
          icono="calendar-outline"
        />
      ) : (
        <ListaMovimientos
          movimientos={delDia}
          variante="azul"
          agruparPorMes={false}
        />
      )}
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  contexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
    textAlign: "center",
    marginBottom: 16,
  },
  botones: {
    flexDirection: "row",
    gap: espaciado.md,
    marginVertical: espaciado.md,
  },
  boton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: colores.fondoClaro,
  },
  botonActivo: {
    backgroundColor: colores.acento,
  },
  textoBoton: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: colores.textoPrincipal,
  },
  textoBotonActivo: {
    color: colores.textoClaro,
  },
  pastel: {
    marginTop: espaciado.sm,
  },
  aporte: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colores.fondoClaro,
    padding: 14,
    borderRadius: 16,
    marginTop: 12,
  },
  datos: {
    flex: 1,
  },
  nombre: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  fecha: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: colores.textoPrincipal,
    marginTop: 4,
  },
  monto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 13,
    color: colores.acento,
  },
});