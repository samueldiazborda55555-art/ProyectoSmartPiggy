import { useLocalSearchParams, useRouter } from "expo-router";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import FormularioMovimiento, {
    type DatosFormulario,
} from "@/components/finanzas/FormularioMovimiento";
import EstadoVacio from "@/components/ui/EstadoVacio";
import MensajeError from "@/components/ui/MensajeError";
import PantallaCarga from "@/components/ui/PantallaCarga";

import { useCategorias } from "@/hooks/useCategorias";
import { useMovimientos } from "@/hooks/useMovimientos";
import { auth } from "@/servicios/firebase";
import { actualizarMovimiento } from "@/servicios/servicioMovimientos";
import {
    formatearFechaFormulario,
    leerFecha,
} from "@/utilidades/formularioMovimiento";

export default function EditarMovimiento() {
  const router = useRouter();

  const parametros = useLocalSearchParams<{
    idMovimiento?: string | string[];
  }>();

  const idMovimiento = Array.isArray(parametros.idMovimiento)
    ? parametros.idMovimiento[0]
    : parametros.idMovimiento;

  const {
    movimientos,
    idUsuario,
    cargando,
    error,
    reintentar,
  } = useMovimientos();

  const {
    uid,
    categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    reintentar: reintentarCategorias,
  } = useCategorias();

  const movimiento = movimientos.find(
    (opcion) => opcion.id === idMovimiento,
  );

  if (cargando || cargandoCategorias) {
    return (
      <PantallaCarga mensaje="Cargando datos del movimiento..." />
    );
  }

  if (error || errorCategorias) {
    return (
      <PantallaBase
        conBarra
        encabezado={
          <EncabezadoPantalla titulo="Editar movimiento" />
        }
      >
        <MensajeError
          mensaje={
            error ??
            errorCategorias ??
            "No pudimos cargar los datos."
          }
          onReintentar={() => {
            void reintentar();
            reintentarCategorias();
          }}
        />
      </PantallaBase>
    );
  }

  if (!movimiento) {
    return (
      <PantallaBase
        conBarra
        encabezado={
          <EncabezadoPantalla titulo="Editar movimiento" />
        }
      >
        <EstadoVacio
          titulo="Movimiento no disponible"
          mensaje="No encontramos este registro en tu cuenta."
          icono="document-outline"
          textoAccion="Ver movimientos"
          onAccion={() =>
            router.replace("/Pestanas/Movimientos")
          }
        />
      </PantallaBase>
    );
  }

  const esIngreso = movimiento.tipo === "ingreso";
  const fechaOriginal = new Date(movimiento.fecha);

  if (!Number.isFinite(fechaOriginal.getTime())) {
    return (
      <PantallaBase
        conBarra
        encabezado={
          <EncabezadoPantalla titulo="Editar movimiento" />
        }
      >
        <EstadoVacio
          titulo="La fecha del registro no es válida"
          mensaje="Este movimiento necesita una revisión antes de poder editarlo."
          icono="calendar-outline"
        />
      </PantallaBase>
    );
  }

  const opciones = esIngreso
    ? [
        {
          id: movimiento.categoriaId,
          nombre: movimiento.etiqueta || "Ingresos",
        },
      ]
    : categorias.filter(
        (categoria) =>
          categoria.id !== "mas" &&
          categoria.id !== "ingresos" &&
          categoria.id !== "ahorros",
      );

  async function guardar(datos: DatosFormulario) {
    if (!movimiento) {
      throw new Error("El movimiento ya no está disponible.");
    }

    const usuario = auth.currentUser;

    if (
      !usuario ||
      usuario.uid !== idUsuario ||
      usuario.uid !== uid
    ) {
      throw new Error("Debes iniciar sesión para editar.");
    }

    const opcion = opciones.find(
      (categoria) => categoria.id === datos.opcionId,
    );

    if (!opcion) {
      throw new Error("Selecciona una categoría válida.");
    }

    const fechaElegida = leerFecha(datos.fecha);

    if (!fechaElegida) {
      throw new Error("La fecha no es válida.");
    }

    // Conserva la hora original al cambiar la fecha.
    fechaElegida.setHours(
      fechaOriginal.getHours(),
      fechaOriginal.getMinutes(),
      fechaOriginal.getSeconds(),
      fechaOriginal.getMilliseconds(),
    );

    const fecha =
      datos.fecha === formatearFechaFormulario(fechaOriginal)
        ? movimiento.fecha
        : fechaElegida.toISOString();

    await actualizarMovimiento(usuario.uid, movimiento.id, {
      tipo: movimiento.tipo,
      categoriaId: opcion.id,
      fecha,
      monto: datos.monto,
      nombre: datos.nombre,
      ...(movimiento.etiqueta === undefined
        ? {}
        : { etiqueta: movimiento.etiqueta }),
      ...(datos.mensaje.trim()
        ? { mensaje: datos.mensaje.trim() }
        : {}),
    });

    router.replace({
      pathname: "/Pestanas/Movimientos/[idMovimiento]",
      params: {
        idMovimiento: movimiento.id,
      },
    });
  }

  return (
    <PantallaBase
      conBarra
      encabezado={
        <EncabezadoPantalla
          titulo={esIngreso ? "Editar ingreso" : "Editar gasto"}
        />
      }
    >
      <FormularioMovimiento
        key={`${idUsuario}-${movimiento.id}`}
        opciones={opciones}
        etiquetaOpcion={
          esIngreso ? "Tipo de ingreso" : "Categoría"
        }
        etiquetaNombre={
          esIngreso ? "Nombre del ingreso" : "Nombre del gasto"
        }
        textoGuardar="Guardar cambios"
        datosIniciales={{
          fecha: formatearFechaFormulario(fechaOriginal),
          opcionId: movimiento.categoriaId,
          monto: movimiento.monto,
          nombre: movimiento.nombre,
          mensaje: movimiento.mensaje ?? "",
        }}
        onGuardar={guardar}
      />
    </PantallaBase>
  );
}