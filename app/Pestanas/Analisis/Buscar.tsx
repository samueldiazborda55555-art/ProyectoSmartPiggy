import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { useState } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import CalendarioMensual from "@/components/finanzas/CalendarioMensual";
import ListaMovimientos from "@/components/finanzas/ListaMovimientos";
import AvisoSinConexion from "@/components/ui/AvisoSinConexion";
import MensajeError from "@/components/ui/MensajeError";
import { CATEGORIAS } from "@/constants/categorias";
import { colores } from "@/constants/colores";
import { useMovimientos } from "@/hooks/useMovimientos";
import type { TipoMovimiento } from "@/tipos/movimiento";
import { diasConMovimientos } from "@/utilidades/calendario";

type Filtros = {
  texto: string;
  categoriaId: string | null;
  fecha: Date | null;
  tipo: TipoMovimiento | null;
};

type PropsVentana = {
  visible: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
};

const OPCIONES_TIPO: {
  valor: TipoMovimiento | null;
  etiqueta: string;
}[] = [
  { valor: null, etiqueta: "Todos" },
  { valor: "ingreso", etiqueta: "Ingresos" },
  { valor: "gasto", etiqueta: "Gastos" },
];

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function formatearFecha(fecha: Date | null) {
  if (!fecha) return "Todas las fechas";

  return fecha.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function VentanaFiltro({
  visible,
  titulo,
  onCerrar,
  children,
}: PropsVentana) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCerrar}
    >
      <View style={styles.fondoModal}>
        <Pressable
          style={styles.capaFondo}
          onPress={onCerrar}
          accessibilityRole="button"
          accessibilityLabel="Cerrar ventana"
        />

        <View
          style={styles.tarjetaModal}
          accessibilityViewIsModal
        >
          <View style={styles.cabeceraModal}>
            <Text style={styles.tituloModal}>
              {titulo}
            </Text>

            <Pressable
              onPress={onCerrar}
              hitSlop={8}
              style={styles.cerrarModal}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
            >
              <Ionicons
                name="close"
                size={22}
                color={colores.textoPrincipal}
              />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function Buscar() {
  const {
    movimientos,
    cargando,
    error,
    reintentar,
  } = useMovimientos();

  // Lo que la persona está editando en el formulario.
  const [texto, setTexto] = useState("");
  const [categoriaId, setCategoriaId] = useState<string | null>(null);
  const [fecha, setFecha] = useState<Date | null>(null);
  const [tipo, setTipo] = useState<TipoMovimiento | null>(null);

  // Los filtros se aplican al pulsar Buscar.
  const [filtrosAplicados, setFiltrosAplicados] =
    useState<Filtros | null>(null);

  const [mostrarCategorias, setMostrarCategorias] = useState(false);
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const hoy = new Date();

  const [anioCalendario, setAnioCalendario] = useState(
    hoy.getFullYear()
  );

  const [mesCalendario, setMesCalendario] = useState(
    hoy.getMonth()
  );

  // Categorías del catálogo, sin el botón "Más".
  const categorias = CATEGORIAS.filter(
    (categoria) => categoria.id !== "mas"
  ).map((categoria) => ({
    id: categoria.id,
    nombre: categoria.nombre,
  }));

  // Permite filtrar también ids presentes en los movimientos
  // que todavía no estén incluidos en el catálogo.
  for (const movimiento of movimientos) {
    const id = movimiento.categoriaId;

    if (id && !categorias.some((categoria) => categoria.id === id)) {
      categorias.push({
        id,
        nombre: id,
      });
    }
  }

  const categoriaSeleccionada = categorias.find(
    (categoria) => categoria.id === categoriaId
  );

  const resultados = filtrosAplicados
    ? movimientos
        .filter((movimiento) => {
          const nombreCategoria =
            categorias.find(
              (categoria) =>
                categoria.id === movimiento.categoriaId
            )?.nombre ?? movimiento.categoriaId;

          const contenido = normalizar(
            [
              movimiento.nombre,
              movimiento.mensaje ?? "",
              nombreCategoria,
            ].join(" ")
          );

          const palabras = normalizar(
            filtrosAplicados.texto
          )
            .split(/\s+/)
            .filter(Boolean);

          const coincideTexto = palabras.every(
            (palabra) => contenido.includes(palabra)
          );

          const coincideCategoria =
            filtrosAplicados.categoriaId === null ||
            movimiento.categoriaId ===
              filtrosAplicados.categoriaId;

          const coincideTipo =
            filtrosAplicados.tipo === null ||
            movimiento.tipo === filtrosAplicados.tipo;

          const fechaMovimiento = new Date(movimiento.fecha);
          const fechaFiltro = filtrosAplicados.fecha;

          const coincideFecha =
            fechaFiltro === null ||
            (
              fechaMovimiento.getFullYear() ===
                fechaFiltro.getFullYear() &&
              fechaMovimiento.getMonth() ===
                fechaFiltro.getMonth() &&
              fechaMovimiento.getDate() ===
                fechaFiltro.getDate()
            );

          return (
            coincideTexto &&
            coincideCategoria &&
            coincideTipo &&
            coincideFecha
          );
        })
        .sort(
          (a, b) =>
            new Date(b.fecha).getTime() -
            new Date(a.fecha).getTime()
        )
    : [];

  const diasMarcados = diasConMovimientos(
    movimientos,
    anioCalendario,
    mesCalendario
  );

  const diaSeleccionado =
    fecha !== null &&
    fecha.getFullYear() === anioCalendario &&
    fecha.getMonth() === mesCalendario
      ? fecha.getDate()
      : null;

  function buscar() {
    if (cargando || error) return;

    Keyboard.dismiss();

    setFiltrosAplicados({
      texto,
      categoriaId,
      fecha,
      tipo,
    });
  }

  function limpiarFiltros() {
    setTexto("");
    setCategoriaId(null);
    setFecha(null);
    setTipo(null);
    setFiltrosAplicados(null);
  }

  function abrirCalendario() {
    Keyboard.dismiss();

    const referencia = fecha ?? new Date();

    setAnioCalendario(referencia.getFullYear());
    setMesCalendario(referencia.getMonth());
    setMostrarCalendario(true);
  }

  return (
    <PantallaBase
      conBarra
      encabezado={
        <View>
          <EncabezadoPantalla titulo="Buscar movimientos" />

          <View style={styles.zonaBusqueda}>
            <View style={styles.campoBusqueda}>
              <Ionicons
                name="search-outline"
                size={20}
                color={colores.textoEtiqueta}
              />

              <TextInput
                style={styles.inputBusqueda}
                value={texto}
                onChangeText={setTexto}
                placeholder="Buscar por nombre o descripción"
                placeholderTextColor={colores.textoSecundario}
                returnKeyType="search"
                onSubmitEditing={buscar}
                accessibilityLabel="Buscar movimientos"
              />
            </View>
          </View>
        </View>
      }
    >
      <AvisoSinConexion />

      <Text style={styles.etiqueta}>Categoría</Text>

      <Pressable
        style={styles.selector}
        onPress={() => {
          Keyboard.dismiss();
          setMostrarCategorias(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="Seleccionar categoría"
      >
        <Text style={styles.textoSelector}>
          {categoriaSeleccionada?.nombre ??
            "Todas las categorías"}
        </Text>

        <Ionicons
          name="chevron-down"
          size={18}
          color={colores.textoPrincipal}
        />
      </Pressable>

      <Text style={styles.etiqueta}>Fecha</Text>

      <Pressable
        style={styles.selector}
        onPress={abrirCalendario}
        accessibilityRole="button"
        accessibilityLabel="Seleccionar fecha"
      >
        <Text style={styles.textoSelector}>
          {formatearFecha(fecha)}
        </Text>

        <Ionicons
          name="calendar-outline"
          size={21}
          color={colores.acento}
        />
      </Pressable>

      <Text style={styles.etiqueta}>
        Tipo de movimiento
      </Text>

      <View style={styles.tipos}>
        {OPCIONES_TIPO.map((opcion) => {
          const seleccionado = tipo === opcion.valor;

          return (
            <Pressable
              key={opcion.etiqueta}
              onPress={() => setTipo(opcion.valor)}
              style={styles.opcionTipo}
              accessibilityRole="radio"
              accessibilityState={{
                checked: seleccionado,
              }}
            >
              <Ionicons
                name={
                  seleccionado
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={22}
                color={
                  seleccionado
                    ? colores.acento
                    : colores.textoEtiqueta
                }
              />

              <Text style={styles.textoTipo}>
                {opcion.etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={buscar}
        disabled={cargando || !!error}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.botonBuscar,
          pressed && styles.presionado,
          (cargando || !!error) && styles.deshabilitado,
        ]}
      >
        <Text style={styles.textoBuscar}>
          Buscar
        </Text>
      </Pressable>

      <Pressable
        onPress={limpiarFiltros}
        accessibilityRole="button"
        style={styles.botonLimpiar}
      >
        <Text style={styles.textoLimpiar}>
          Limpiar filtros
        </Text>
      </Pressable>

      {cargando ? (
        <View style={styles.estado}>
          <ActivityIndicator
            size="large"
            color={colores.acento}
          />

          <Text style={styles.mensaje}>
            Cargando movimientos...
          </Text>
        </View>
      ) : error ? (
        <MensajeError
          mensaje={error}
          onReintentar={() => {
            void reintentar();
          }}
        />
      ) : filtrosAplicados === null ? (
        <Text style={styles.mensaje}>
          Elige los filtros y pulsa Buscar.
          Puedes dejarlos vacíos para ver todos tus movimientos.
        </Text>
      ) : (
        <View style={styles.resultados}>
          <Text style={styles.tituloResultados}>
            {resultados.length}{" "}
            {resultados.length === 1
              ? "movimiento encontrado"
              : "movimientos encontrados"}
          </Text>

          {resultados.length === 0 ? (
            <Text style={styles.mensaje}>
              No encontramos movimientos con esos filtros.
              Prueba otra fecha o categoría.
            </Text>
          ) : (
            <View style={styles.listaResultados}>
              <ListaMovimientos
                movimientos={resultados}
                variante="azul"
                agruparPorMes={false}
              />
            </View>
          )}
        </View>
      )}

      <VentanaFiltro
        visible={mostrarCategorias}
        titulo="Seleccionar categoría"
        onCerrar={() => setMostrarCategorias(false)}
      >
        {[
          { id: null, nombre: "Todas las categorías" },
          ...categorias,
        ].map((categoria) => (
          <Pressable
            key={categoria.id ?? "todas"}
            style={styles.opcionCategoria}
            onPress={() => {
              setCategoriaId(categoria.id);
              setMostrarCategorias(false);
            }}
            accessibilityRole="radio"
            accessibilityState={{
              checked: categoriaId === categoria.id,
            }}
          >
            <Text style={styles.nombreCategoria}>
              {categoria.nombre}
            </Text>

            <Ionicons
              name={
                categoriaId === categoria.id
                  ? "radio-button-on"
                  : "radio-button-off"
              }
              size={22}
              color={colores.acento}
            />
          </Pressable>
        ))}
      </VentanaFiltro>

      <VentanaFiltro
        visible={mostrarCalendario}
        titulo="Seleccionar fecha"
        onCerrar={() => setMostrarCalendario(false)}
      >
        <CalendarioMensual
          anio={anioCalendario}
          mes={mesCalendario}
          diaSeleccionado={diaSeleccionado}
          diasConMovimientos={diasMarcados}
          onCambiarMes={setMesCalendario}
          onCambiarAnio={setAnioCalendario}
          onSeleccionarDia={(dia) => {
            setFecha(
              new Date(anioCalendario, mesCalendario, dia)
            );

            setMostrarCalendario(false);
          }}
        />

        <Pressable
          style={styles.botonLimpiar}
          onPress={() => {
            setFecha(null);
            setMostrarCalendario(false);
          }}
          accessibilityRole="button"
        >
          <Text style={styles.textoLimpiar}>
            Usar todas las fechas
          </Text>
        </Pressable>
      </VentanaFiltro>
    </PantallaBase>
  );
}

const styles = StyleSheet.create({
  zonaBusqueda: {
    backgroundColor: colores.fondo,
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  campoBusqueda: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    backgroundColor: colores.hojaClara,
    paddingHorizontal: 14,
  },
  inputBusqueda: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  etiqueta: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
    marginBottom: 8,
  },
  selector: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderRadius: 14,
    backgroundColor: colores.fondoClaro,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 24,
  },
  textoSelector: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  tipos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  opcionTipo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
  },
  textoTipo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: colores.textoPrincipal,
  },
  botonBuscar: {
    alignSelf: "center",
    minWidth: 160,
    minHeight: 44,
    borderRadius: 24,
    backgroundColor: colores.acento,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  textoBuscar: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: colores.textoClaro,
  },
  botonLimpiar: {
    alignSelf: "center",
    minHeight: 44,
    justifyContent: "center",
    marginTop: 6,
  },
  textoLimpiar: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: colores.acento,
    textAlign: "center",
  },
  resultados: {
    marginTop: 22,
  },
  tituloResultados: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: colores.textoPrincipal,
    marginBottom: 12,
  },
  listaResultados: {
    backgroundColor: colores.fondoClaro,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  estado: {
    alignItems: "center",
    gap: 12,
    marginTop: 24,
  },
  mensaje: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoEtiqueta,
    textAlign: "center",
    marginTop: 16,
  },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(3, 19, 20, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  capaFondo: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  tarjetaModal: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "85%",
    borderRadius: 24,
    backgroundColor: colores.fondoClaro,
    padding: 20,
  },
  cabeceraModal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  tituloModal: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: colores.textoPrincipal,
  },
  cerrarModal: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  opcionCategoria: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 48,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colores.hojaClara,
  },
  nombreCategoria: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: colores.textoPrincipal,
  },
  presionado: {
    opacity: 0.75,
  },
  deshabilitado: {
    opacity: 0.5,
  },
});