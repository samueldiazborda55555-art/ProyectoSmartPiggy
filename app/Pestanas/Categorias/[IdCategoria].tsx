import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ICONOS } from '@/components/finanzas/FichaCategoria';
import PresupuestoMensual from '@/components/finanzas/PresupuestoMensual';
import ResumenSaldo from '@/components/finanzas/ResumenSaldo';
import MensajeError from '@/components/ui/MensajeError';
import { colores } from '@/constants/colores';
import { medidas } from '@/constants/espaciado';
import { useAbrirCalendario } from '@/hooks/useAbrirCalendario';
import { useCategorias } from '@/hooks/useCategorias';
import { useMovimientos } from '@/hooks/useMovimientos';
import type { Movimiento } from '@/tipos/movimiento';
import { calcularResumen } from '@/utilidades/resumenFinanciero';

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONEDA = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatearFecha(valor: string) {
  const fecha = new Date(valor);

  if (!Number.isFinite(fecha.getTime())) {
    return 'Fecha no disponible';
  }

  const hora = String(fecha.getHours()).padStart(2, '0');
  const minutos = String(fecha.getMinutes()).padStart(2, '0');

  return `${hora}:${minutos} - ${
    MESES[fecha.getMonth()]
  } ${fecha.getDate()}`;
}

function agruparPorMes(lista: Movimiento[]) {
  const ordenados = [...lista]
    .filter((movimiento) =>
      Number.isFinite(new Date(movimiento.fecha).getTime()),
    )
    .sort(
      (a, b) =>
        new Date(b.fecha).getTime() -
        new Date(a.fecha).getTime(),
    );

  const grupos = new Map<
    string,
    {
      clave: string;
      titulo: string;
      anio: number;
      mes: number;
      movimientos: Movimiento[];
    }
  >();

  for (const movimiento of ordenados) {
    const fecha = new Date(movimiento.fecha);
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
        movimientos: [],
      };

      grupos.set(clave, grupo);
    }

    grupo.movimientos.push(movimiento);
  }

  return Array.from(grupos.values());
}

export default function DetalleCategoria() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const abrirCalendario = useAbrirCalendario();

  const { IdCategoria } = useLocalSearchParams<{
    IdCategoria?: string | string[];
  }>();

  const idCategoria = Array.isArray(IdCategoria)
    ? IdCategoria[0]
    : IdCategoria;

  const {
    uid,
    categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    reintentar: reintentarCategorias,
  } = useCategorias();

  const {
    movimientos: todos,
    cargando: cargandoMovimientos,
    error: errorMovimientos,
    reintentar: reintentarMovimientos,
  } = useMovimientos();

  const categoria = categorias.find(
    (opcion) =>
      opcion.id === idCategoria &&
      opcion.id !== 'mas' &&
      opcion.id !== 'ahorros',
  );

  const movimientos = todos.filter(
    (movimiento) =>
      movimiento.tipo === 'gasto' &&
      movimiento.categoriaId === categoria?.id,
  );

  const resumen = calcularResumen(todos);
  const grupos = agruparPorMes(movimientos);

  const cargando = cargandoCategorias || cargandoMovimientos;
  const hayError = !!errorCategorias || !!errorMovimientos;

  const puedeAgregar =
    !!uid &&
    !!categoria &&
    !cargando &&
    !hayError;

  function volver() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/Pestanas/Categorias');
  }

  function agregarGasto() {
    if (!puedeAgregar || !categoria) return;

    router.push({
      pathname: '/Pestanas/Categorias/Agregar-gasto',
      params: {
        idCategoria: categoria.id,
      },
    });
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

            <Text style={styles.titulo}>
              {categoria?.nombre ?? 'Categoría'}
            </Text>

            <Pressable
              style={styles.ladoDerecho}
              onPress={() => router.push('/Notificaciones')}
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

          <PresupuestoMensual movimientos={todos} />
        </View>

        <ScrollView
          style={styles.hoja}
          contentContainerStyle={[
            styles.contenido,
            {
              paddingBottom:
                medidas.alturaBarra + insets.bottom + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {cargando ? (
            <Text style={styles.vacio}>
              Cargando categoría y movimientos...
            </Text>
          ) : !uid ? (
            <Text style={styles.vacio}>
              Inicia sesión para consultar tus categorías.
            </Text>
          ) : hayError ? (
            <View style={styles.grupo}>
              {!!errorCategorias && (
                <MensajeError
                  mensaje={errorCategorias}
                  onReintentar={reintentarCategorias}
                />
              )}

              {!!errorMovimientos && (
                <MensajeError
                  mensaje={errorMovimientos}
                  onReintentar={reintentarMovimientos}
                />
              )}
            </View>
          ) : !categoria ? (
            <Text style={styles.vacio}>
              Esta categoría no está disponible.
            </Text>
          ) : (
            <>
              {grupos.length === 0 && (
                <Text style={styles.vacio}>
                  No hay movimientos en esta categoría.
                </Text>
              )}

              {grupos.map((grupo) => (
                <View
                  key={grupo.clave}
                  style={styles.grupo}
                >
                  <View style={styles.mesFila}>
                    <Text style={styles.mes}>
                      {grupo.titulo}
                    </Text>

                    <Pressable
                      style={styles.calendario}
                      accessibilityRole="button"
                      accessibilityLabel={`Abrir calendario de ${grupo.titulo}`}
                      hitSlop={8}
                      onPress={() =>
                        abrirCalendario(
                          grupo.anio,
                          grupo.mes,
                        )
                      }
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color={colores.textoClaro}
                      />
                    </Pressable>
                  </View>

                  {grupo.movimientos.map((movimiento) => (
                    <View
                      key={movimiento.id}
                      style={styles.fila}
                    >
                      <View style={styles.iconoCaja}>
                        <MaterialCommunityIcons
                          name={
                            ICONOS[movimiento.categoriaId] ??
                            ICONOS.personalizada
                          }
                          size={22}
                          color={colores.textoClaro}
                        />
                      </View>

                      <View style={styles.datos}>
                        <Text style={styles.nombre}>
                          {movimiento.nombre}
                        </Text>

                        <Text style={styles.fecha}>
                          {formatearFecha(movimiento.fecha)}
                        </Text>
                      </View>

                      <Text style={styles.monto}>
                        {MONEDA.format(-movimiento.monto)}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}

              <Pressable
                style={[
                  styles.boton,
                  !puedeAgregar && styles.deshabilitado,
                ]}
                disabled={!puedeAgregar}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: !puedeAgregar,
                }}
                onPress={agregarGasto}
              >
                <Text style={styles.textoBoton}>
                  Agregar Gastos
                </Text>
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
    alignItems: 'center',
  },
  pantalla: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
  },
  encabezado: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 16,
  },
  barraTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    gap: 12,
  },
  lado: {
    width: 34,
    height: 34,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  ladoDerecho: {
    width: 34,
    height: 34,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  titulo: {
    flex: 1,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: colores.textoPrincipal,
    textAlign: 'center',
  },
  campana: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colores.mentaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hoja: {
    flex: 1,
    backgroundColor: colores.hojaClara,
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
  },
  contenido: {
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 24,
  },
  vacio: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    textAlign: 'center',
    color: colores.textoPrincipal,
  },
  grupo: {
    gap: 12,
  },
  mesFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mes: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  calendario: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colores.acento,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconoCaja: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colores.azulClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  datos: {
    flex: 1,
  },
  nombre: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  fecha: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 10,
    color: colores.textoPrincipal,
  },
  monto: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: colores.azul,
    flexShrink: 1,
    textAlign: 'right',
  },
  boton: {
    marginTop: 8,
    alignSelf: 'center',
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: colores.acento,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBoton: {
    fontFamily: 'Poppins_600SemiBold',
    color: colores.textoClaro,
    fontSize: 13,
  },
  deshabilitado: {
    opacity: 0.6,
  },
});