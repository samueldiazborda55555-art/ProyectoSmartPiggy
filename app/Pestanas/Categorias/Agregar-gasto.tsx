import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import FormularioMovimiento, {
  type DatosFormulario,
} from '@/components/finanzas/FormularioMovimiento';
import { CATEGORIAS } from '@/constants/categorias';
import { colores } from '@/constants/colores';
import { auth } from '@/servicios/firebase';
import { crearMovimiento } from '@/servicios/servicioMovimientos';
import { fechaFormularioAISO } from '@/utilidades/formularioMovimiento';

const OPCIONES_GASTO = CATEGORIAS.filter((categoria) => categoria.id !== 'mas');
// Colores del Figma (todavía no están en colores.ts)
const VERDE = '#0e8a4b';
const GRIS_HOJA = '#e9eff2';

export default function AgregarGasto() {
  const router = useRouter();
  const { idCategoria } = useLocalSearchParams<{ idCategoria?: string }>();
  const categoriaInicial = OPCIONES_GASTO.find((categoria) => categoria.id === idCategoria);

  function volver() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/Pestanas/Categorias');
  }

  async function guardar(datos: DatosFormulario) {
    const usuario = auth.currentUser;
    if (!usuario) {
      throw new Error('Debes iniciar sesión para guardar un gasto.');
    }

    const categoria = OPCIONES_GASTO.find((opcion) => opcion.id === datos.opcionId);
    if (!categoria) {
      throw new Error('Selecciona una categoría de gasto.');
    }

    await crearMovimiento(usuario.uid, {
      tipo: 'gasto',
      categoriaId: categoria.id,
      fecha: fechaFormularioAISO(datos.fecha),
      monto: datos.monto,
      nombre: datos.nombre,
      ...(datos.mensaje ? { mensaje: datos.mensaje } : {}),
    });

    volver();
  }
  return (
    <View style={styles.fondo}>
      <View style={styles.pantalla}>
        <View style={styles.encabezado}>
          <Pressable style={styles.lado} onPress={volver}>
            <Ionicons name="arrow-back" size={22} color={colores.textoPrincipal} />
          </Pressable>
          <Text style={styles.titulo}>Agregar Gastos</Text>
          <View style={[styles.lado, { alignItems: 'flex-end' }]}>
            <View style={styles.campana}>
              <Ionicons name="notifications-outline" size={16} color={VERDE} />
            </View>
          </View>
        </View>

        <ScrollView style={styles.hoja} contentContainerStyle={styles.contenido}>
          <FormularioMovimiento
            key={categoriaInicial?.id}
            opciones={OPCIONES_GASTO}
            opcionInicial={categoriaInicial?.id}
            onGuardar={guardar}
          />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#ffffff', alignItems: 'center' },
  pantalla: { flex: 1, width: '100%', maxWidth: 430 },
  encabezado: {
    paddingTop: 48, paddingHorizontal: 24, paddingBottom: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  lado: { width: 32 },
  titulo: { fontSize: 16, fontWeight: '600', color: colores.textoPrincipal },
  campana: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#dcefe3', alignItems: 'center', justifyContent: 'center',
  },
  hoja: {
    flex: 1, backgroundColor: GRIS_HOJA,
    borderTopLeftRadius: 44, borderTopRightRadius: 44,
  },
  contenido: { padding: 24, paddingTop: 32 },
});