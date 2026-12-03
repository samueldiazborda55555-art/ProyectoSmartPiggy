import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { colores } from "@/constants/colores";
import { espaciado } from "@/constants/espaciado";
import type { Movimiento } from "@/tipos/movimiento";
import { nombreMes } from "@/utilidades/formatearFecha";
import ItemMovimiento from "./ItemMovimiento";

type Props = {
  movimientos: Movimiento[];
  variante?: "inicio" | "azul";
  agruparPorMes?: boolean;
};

function claveMes(iso: string) {
  const fecha = new Date(iso);
  return fecha.getFullYear() * 12 + fecha.getMonth();
}

export default function ListaMovimientos({
  movimientos,
  variante = "inicio",
  agruparPorMes = true,
}: Props) {
  const router = useRouter();

  function abrirMovimiento(movimiento: Movimiento) {
    router.push({
      pathname: "/Pestanas/Movimientos/[idMovimiento]",
      params: { idMovimiento: movimiento.id },
    });
  }

  if (!agruparPorMes) {
    return (
      <View>
        {movimientos.map((movimiento) => (
          <ItemMovimiento
            key={movimiento.id}
            movimiento={movimiento}
            variante={variante}
            onPress={() => abrirMovimiento(movimiento)}
          />
        ))}
      </View>
    );
  }

  const grupos: {
    clave: number;
    mes: string;
    items: Movimiento[];
  }[] = [];

  movimientos.forEach((movimiento) => {
    const clave = claveMes(movimiento.fecha);
    const grupo = grupos.find((opcion) => opcion.clave === clave);

    if (grupo) {
      grupo.items.push(movimiento);
    } else {
      grupos.push({
        clave,
        mes: nombreMes(movimiento.fecha),
        items: [movimiento],
      });
    }
  });

  return (
    <View>
      {grupos.map((grupo) => (
        <View key={grupo.clave}>
          <Text style={styles.mes}>{grupo.mes}</Text>

          {grupo.items.map((movimiento) => (
            <ItemMovimiento
              key={movimiento.id}
              movimiento={movimiento}
              variante={variante}
              onPress={() => abrirMovimiento(movimiento)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  mes: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: colores.textoPrincipal,
    marginTop: espaciado.md,
    marginBottom: espaciado.xs,
  },
});