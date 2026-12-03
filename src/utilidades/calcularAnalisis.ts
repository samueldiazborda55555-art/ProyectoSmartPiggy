import type { Movimiento } from "@/tipos/movimiento";

export type PeriodoAnalisis =
  | "diario"
  | "semanal"
  | "mensual"
  | "anual";

export type BarraAnalisis = {
  etiqueta: string;
  ingresos: number;
  gastos: number;
};

export type ResultadoAnalisis = {
  barras: BarraAnalisis[];
  totalIngresos: number;
  totalGastos: number;
};

const MESES_CORTOS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

const MS_DIA = 24 * 60 * 60 * 1000;

function diaCalendario(fecha: Date) {
  // Usa los componentes locales sin depender de días de 24 horas.
  const referencia = new Date(0);
  referencia.setUTCFullYear(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate(),
  );
  referencia.setUTCHours(0, 0, 0, 0);

  return referencia.getTime() / MS_DIA;
}

function diasEntre(desde: Date, hasta: Date) {
  return diaCalendario(hasta) - diaCalendario(desde);
}

function redondear(numero: number) {
  return Math.round(numero * 100) / 100;
}

export function calcularAnalisis(
  movimientos: Movimiento[],
  periodo: PeriodoAnalisis,
  ahora = new Date(),
): ResultadoAnalisis {
  let etiquetas: string[];
  let indiceDe: (fecha: Date) => number;

  if (periodo === "diario") {
    // Últimos siete días, del más antiguo hasta hoy.
    etiquetas = Array.from({ length: 7 }, (_, indice) => {
      const fecha = new Date(ahora);
      fecha.setDate(fecha.getDate() - (6 - indice));

      return `${fecha.getDate()}/${fecha.getMonth() + 1}`;
    });

    indiceDe = (fecha) => {
      const atras = diasEntre(fecha, ahora);
      return atras >= 0 && atras < 7 ? 6 - atras : -1;
    };
  } else if (periodo === "semanal") {
    // Cuatro bloques de siete días.
    etiquetas = ["sem. 1", "sem. 2", "sem. 3", "sem. 4"];

    indiceDe = (fecha) => {
      const atras = diasEntre(fecha, ahora);

      return atras >= 0 && atras < 28
        ? 3 - Math.floor(atras / 7)
        : -1;
    };
  } else if (periodo === "mensual") {
    // Últimos seis meses, incluyendo el actual.
    const base = ahora.getFullYear() * 12 + ahora.getMonth();

    etiquetas = Array.from({ length: 6 }, (_, indice) => {
      const numeroMes = base - (5 - indice);
      const mes = ((numeroMes % 12) + 12) % 12;

      return MESES_CORTOS[mes];
    });

    indiceDe = (fecha) => {
      const atras =
        base - (fecha.getFullYear() * 12 + fecha.getMonth());

      return atras >= 0 && atras < 6 ? 5 - atras : -1;
    };
  } else {
    // Últimos cinco años, incluyendo el actual.
    const anio = ahora.getFullYear();

    etiquetas = Array.from(
      { length: 5 },
      (_, indice) => String(anio - (4 - indice)),
    );

    indiceDe = (fecha) => {
      const atras = anio - fecha.getFullYear();

      return atras >= 0 && atras < 5 ? 4 - atras : -1;
    };
  }

  const barras: BarraAnalisis[] = etiquetas.map((etiqueta) => ({
    etiqueta,
    ingresos: 0,
    gastos: 0,
  }));

  for (const movimiento of movimientos) {
    const fecha = new Date(movimiento.fecha);

    if (
      !Number.isFinite(fecha.getTime()) ||
      !Number.isFinite(movimiento.monto) ||
      movimiento.monto <= 0 ||
      (movimiento.tipo !== "ingreso" &&
        movimiento.tipo !== "gasto")
    ) {
      continue;
    }

    // No incluye registros de días posteriores a hoy.
    if (diasEntre(fecha, ahora) < 0) continue;

    const indice = indiceDe(fecha);

    if (
      !Number.isInteger(indice) ||
      indice < 0 ||
      indice >= barras.length
    ) {
      continue;
    }

    if (movimiento.tipo === "ingreso") {
      barras[indice].ingresos += movimiento.monto;
    } else {
      barras[indice].gastos += movimiento.monto;
    }
  }

  for (const barra of barras) {
    barra.ingresos = redondear(barra.ingresos);
    barra.gastos = redondear(barra.gastos);
  }

  return {
    barras,
    totalIngresos: redondear(
      barras.reduce((total, barra) => total + barra.ingresos, 0),
    ),
    totalGastos: redondear(
      barras.reduce((total, barra) => total + barra.gastos, 0),
    ),
  };
}