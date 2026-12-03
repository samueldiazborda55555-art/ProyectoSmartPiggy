import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import EncabezadoPantalla from "@/components/disposicion/EncabezadoPantalla";
import PantallaBase from "@/components/disposicion/PantallaBase";
import type {
  DatosFormulario,
  Opcion,
} from "@/components/finanzas/FormularioMovimiento";
import FormularioMovimiento from "@/components/finanzas/FormularioMovimiento";
import { auth } from "@/servicios/firebase";
import { crearMovimiento } from "@/servicios/servicioMovimientos";
import { fechaFormularioAISO } from "@/utilidades/formularioMovimiento";

const OPCIONES_INGRESO: Opcion[] = [
  { id: "mensual", nombre: "Mensual" },
  { id: "pagos", nombre: "Pagos" },
  { id: "inversion", nombre: "Inversión" },
  { id: "otros", nombre: "Otros" },
];

export default function AgregarIngreso() {
  const [versionFormulario, setVersionFormulario] = useState(0);

  // Al entrar a esta pantalla se crea un formulario nuevo.
  useFocusEffect(
    useCallback(() => {
      setVersionFormulario((actual) => actual + 1);
    }, []),
  );

  async function guardarIngreso(datos: DatosFormulario): Promise<void> {
    const usuario = auth.currentUser;

    if (!usuario) {
      throw new Error("Debes iniciar sesión para guardar un ingreso.");
    }

    const opcion = OPCIONES_INGRESO.find((item) => item.id === datos.opcionId);

    if (!opcion) {
      throw new Error("Selecciona una categoría de ingreso.");
    }

    try {
      await crearMovimiento(usuario.uid, {
        tipo: "ingreso",
        categoriaId: "ingresos",
        etiqueta: opcion.nombre,
        fecha: fechaFormularioAISO(datos.fecha),
        monto: datos.monto,
        nombre: datos.nombre,
        ...(datos.mensaje ? { mensaje: datos.mensaje } : {}),
      });
    } catch (error) {
      console.error("Error al guardar el ingreso:", error);

      throw error;
    }

    router.replace("/Pestanas/Inicio");
  }

  return (
    <PantallaBase
      conBarra
      encabezado={<EncabezadoPantalla titulo="Agregar ingresos" />}
    >
      <FormularioMovimiento
        key={versionFormulario}
        opciones={OPCIONES_INGRESO}
        etiquetaOpcion="Categoría"
        textoOpcion="Selecciona la categoría"
        etiquetaNombre="Nombre del ingreso"
        placeholderNombre="Ejemplo: Salario"
        onGuardar={guardarIngreso}
      />
    </PantallaBase>
  );
}
