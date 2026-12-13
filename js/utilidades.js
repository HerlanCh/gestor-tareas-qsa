/**
 * utilidades.js
 * Constantes y funciones de apoyo compartidas por todas las clases.
 */

const PRIORIDADES = ['alta', 'media', 'baja'];

const LIMITES = Object.freeze({
  TITULO_MIN: 3,
  TITULO_MAX: 60,
  DESCRIPCION_MAX: 200,
  ANIO_MIN: 2000,
  ANIO_MAX: 2099,
});

const ETIQUETA_PRIORIDAD = { alta: 'Alta', media: 'Media', baja: 'Baja' };

/** Fecha local de hoy en formato ISO (AAAA-MM-DD). */
function hoyISO(fecha = new Date()) {
  const a = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

/** Suma (o resta) días a una fecha ISO y devuelve otra fecha ISO. */
function sumarDias(iso, dias) {
  const [a, m, d] = iso.split('-').map(Number);
  return hoyISO(new Date(a, m - 1, d + dias));
}

/** Diferencia en días enteros entre dos fechas ISO (hasta - desde). */
function diasEntre(desdeISO, hastaISO) {
  const aUTC = (iso) => {
    const [a, m, d] = iso.split('-').map(Number);
    return Date.UTC(a, m - 1, d);
  };
  return Math.round((aUTC(hastaISO) - aUTC(desdeISO)) / 86400000);
}

/** true si el valor es una fecha real AAAA-MM-DD dentro del rango de años permitido. */
function esFechaISO(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [a, m, d] = valor.split('-').map(Number);
  if (a < LIMITES.ANIO_MIN || a > LIMITES.ANIO_MAX) return false;
  const f = new Date(a, m - 1, d);
  return f.getFullYear() === a && f.getMonth() === m - 1 && f.getDate() === d;
}

/** Quita espacios al inicio/fin y colapsa espacios repetidos (conserva saltos de línea). */
function limpiarTexto(valor) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[ \t]+/g, ' ').trim();
}

/** Minúsculas y sin tildes: para comparar y buscar sin importar acentos. */
function normalizarTexto(valor) {
  if (typeof valor !== 'string') return '';
  return valor
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Identificador único simple (funciona también abriendo el archivo con file://). */
function generarId() {
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** "viernes, 18 de diciembre de 2026" */
function formatearFechaLarga(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('es', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(a, m - 1, d));
}

/** "vie, 18 dic 2026" */
function formatearFechaCorta(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('es', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(a, m - 1, d));
}
