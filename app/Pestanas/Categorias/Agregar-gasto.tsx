import { Ionicons } from '@expo/vector-icons';
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import FormularioMovimiento, {
  type DatosFormulario,
} from '@/components/finanzas/FormularioMovimiento';
import MensajeError from '@/components/ui/MensajeError';
import { colores } from '@/constants/colores';
import { useCategorias } from '@/hooks/useCategorias';
import { auth } from '@/servicios/firebase';
import { crearMovimiento } from '@/servicios/servicioMovimientos';
import { fechaFormularioAISO } from '@/utilidades/formularioMovimiento';

export default function AgregarGasto() {
  const router = useRouter();

  const { idCategoria } = useLocalSearchParams<{
    idCategoria?: string | string[];
  }>();

  const idInicial = Array.isArray(idCategoria)
    ? idCategoria[0]
    : idCategoria;

  const {
    uid,
    categorias,
    cargando,
    error,
    reintentar,
  } = useCategorias();

  const opcionesGasto = categorias.filter(
    (categoria) =>
      categoria.id !== 'mas' &&
      categoria.id !== 'ingresos' &&
      categoria.id !== 'ahorros',
  );

  const categoriaInicial = opcionesGasto.find(
    (categoria) => categoria.id === idInicial,
  );

  const [versionFormulario, setVersionFormulario] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setVersionFormulario((anterior) => anterior + 1);
    }, []),
  );

  function volver() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/Pestanas/Categorias');
  }

  async function guardar(datos: DatosFormulario) {
    const usuario = auth.currentUser;

    if (!usuario || usuario.uid !== uid) {
      throw new Error('Debes iniciar sesión para guardar un gasto.');
    }

    const categoria = opcionesGasto.find(
      (opcion) => opcion.id === datos.opcionId,
    );

    if (!categoria) {
      throw new Error('Selecciona una categoría de gasto válida.');
    }

    await crearMovimiento(usuario.uid, {
      tipo: 'gasto',
      categoriaId: categoria.id,
      fecha: fechaFormularioAISO(datos.fecha),
      monto: datos.monto,
      nombre: datos.nombre,
      ...(datos.mensaje?.trim()
        ? { mensaje: datos.mensaje.trim() }
        : {}),
    });

    volver();
  }

  return (
    <View style={styles.fondo}>
      <View style={styles.pantalla}>
        <View style={styles.encabezado}>
          <Pressable
            style={styles.lado}
            onPress={volver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={colores.textoPrincipal}
            />
          </Pressable>

          <Text style={styles.titulo}>Agregar Gastos</Text>

          <View style={[styles.lado, styles.ladoDerecho]}>
            <View style={styles.campana}>
              <Ionicons
                name="notifications-outline"
                size={16}
                color={colores.acento}
              />
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.hoja}
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
        >
          {cargando ? (
            <Text style={styles.aviso}>Cargando categorías...</Text>
          ) : error ? (
            <MensajeError
              mensaje={error}
              onReintentar={reintentar}
            />
          ) : !uid ? (
            <Text style={styles.aviso}>
              Inicia sesión para registrar tus gastos.
            </Text>
          ) : opcionesGasto.length === 0 ? (
            <Text style={styles.aviso}>
              No tienes categorías disponibles para registrar gastos.
            </Text>
          ) : (
            <FormularioMovimiento
              key={`${uid}-${categoriaInicial?.id ?? 'sin-categoria'}-${versionFormulario}`}
              opciones={opcionesGasto}
              opcionInicial={categoriaInicial?.id}
              textoOpcion="Selecciona una categoría"
              onGuardar={guardar}
            />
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
    paddingTop: 48,
    paddingHorizontal: 24,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lado: {
    width: 32,
  },
  ladoDerecho: {
    alignItems: 'flex-end',
  },
  titulo: {
    fontSize: 16,
    fontWeight: '600',
    color: colores.textoPrincipal,
  },
  campana: {
    width: 26,
    height: 26,
    borderRadius: 13,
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
    padding: 24,
    paddingTop: 32,
  },
  aviso: {
    fontSize: 13,
    color: colores.textoPrincipal,
    textAlign: 'center',
  },
});