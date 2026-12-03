export function convertirMonto(texto: string): number | null {
  const limpio = texto.trim().replace(/\$/g, "").replace(/\s/g, "");

  const formato = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

  if (!formato.test(limpio)) return null;

  const valor = Number(limpio.replace(/\./g, "").replace(",", "."));

  if (
    !Number.isFinite(valor) ||
    valor <= 0 ||
    !Number.isSafeInteger(Math.round(valor * 100))
  ) {
    return null;
  }

  return valor;
}

export function leerFecha(texto: string): Date | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());

  if (!partes) return null;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const anio = Number(partes[3]);

  if (anio < 1 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  const fecha = new Date(0);
  fecha.setFullYear(anio, mes - 1, dia);
  fecha.setHours(12, 0, 0, 0);

  return fecha.getFullYear() === anio &&
    fecha.getMonth() === mes - 1 &&
    fecha.getDate() === dia
    ? fecha
    : null;
}

export function formatearFechaFormulario(fecha: Date = new Date()): string {
  const dia = String(fecha.getDate()).padStart(2, "0");
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const anio = String(fecha.getFullYear()).padStart(4, "0");

  return `${dia}/${mes}/${anio}`;
}

export function fechaFormularioAISO(texto: string): string {
  const fecha = leerFecha(texto);

  if (!fecha) {
    throw new Error("Escribe una fecha válida en DD/MM/AAAA");
  }

  // Conserva el día elegido y añade la hora del guardado.
  const ahora = new Date();

  fecha.setHours(
    ahora.getHours(),
    ahora.getMinutes(),
    ahora.getSeconds(),
    ahora.getMilliseconds(),
  );

  return fecha.toISOString();
}
