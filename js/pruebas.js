/**
 * pruebas.js
 * Casos de prueba de caja negra (CN) y caja blanca (CB) ejecutados sobre el código real.
 */

const HOY = hoyISO();
const MANANA = sumarDias(HOY, 1);
const AYER = sumarDias(HOY, -1);

const CASOS = [];

/** Registra un caso. `ejecutar` devuelve el valor obtenido; se compara con `esperado`. */
function caso(id, tipo, requisito, descripcion, entrada, esperado, ejecutar) {
  CASOS.push({ id, tipo, requisito, descripcion, entrada, esperado, ejecutar });
}

/* ---------- Ayudantes ---------- */

function datosValidos(cambios = {}) {
  return { titulo: 'Estudiar QSA', descripcion: '', prioridad: 'media', fechaLimite: MANANA, ...cambios };
}

function camposConError(resultado) {
  return Object.keys(resultado.errores).sort();
}

function nuevoGestor(almacenamiento = new AlmacenamientoMemoria()) {
  return new GestorTareas(new RepositorioTareas(almacenamiento, 'pruebas'));
}

function tarea(id, titulo, prioridad, fechaLimite, completada = false, descripcion = '') {
  return new Tarea({ id, titulo, descripcion, prioridad, fechaLimite, completada });
}

const validar = (d, tareas = [], idExcluir = null) => camposConError(Validador.validarTarea(d, tareas, idExcluir));
const ids = (lista) => lista.map((t) => t.id);

/* =========================================================
   CAJA NEGRA · RF1 Registrar tareas
   ========================================================= */

caso('CN-01', 'Caja negra', 'RF1', 'Registrar con todos los datos válidos', 'título "Estudiar QSA", media, mañana', true,
  () => nuevoGestor().registrar(datosValidos()).ok);

caso('CN-02', 'Caja negra', 'RF1', 'Título vacío (clase inválida)', 'título ""', ['titulo'],
  () => validar(datosValidos({ titulo: '' })));

caso('CN-03', 'Caja negra', 'RF1', 'Título solo con espacios', 'título "     "', ['titulo'],
  () => validar(datosValidos({ titulo: '     ' })));

caso('CN-04', 'Caja negra', 'RF1', 'Título de 2 caracteres (límite inferior − 1)', 'título "ab"', ['titulo'],
  () => validar(datosValidos({ titulo: 'ab' })));

caso('CN-05', 'Caja negra', 'RF1', 'Título de 3 caracteres (límite inferior)', 'título "abc"', [],
  () => validar(datosValidos({ titulo: 'abc' })));

caso('CN-06', 'Caja negra', 'RF1', 'Título de 60 caracteres (límite superior)', 'título de 60 "a"', [],
  () => validar(datosValidos({ titulo: 'a'.repeat(60) })));

caso('CN-07', 'Caja negra', 'RF1', 'Título de 61 caracteres (límite superior + 1)', 'título de 61 "a"', ['titulo'],
  () => validar(datosValidos({ titulo: 'a'.repeat(61) })));

caso('CN-08', 'Caja negra', 'RF1', 'Título duplicado de una tarea pendiente (otra mayúscula y tilde)',
  'existe "Estudiar QSA" pendiente; nuevo "estudiar qsá"', ['titulo'],
  () => validar(datosValidos({ titulo: 'estudiar qsá' }), [tarea('a', 'Estudiar QSA', 'media', MANANA)]));

caso('CN-09', 'Caja negra', 'RF1', 'Título igual al de una tarea ya completada (permitido)',
  'existe "Estudiar QSA" completada', [],
  () => validar(datosValidos(), [tarea('a', 'Estudiar QSA', 'media', MANANA, true)]));

caso('CN-10', 'Caja negra', 'RF1', 'Descripción de 200 caracteres (límite superior)', 'descripción de 200 "x"', [],
  () => validar(datosValidos({ descripcion: 'x'.repeat(200) })));

caso('CN-11', 'Caja negra', 'RF1', 'Descripción de 201 caracteres (límite superior + 1)', 'descripción de 201 "x"', ['descripcion'],
  () => validar(datosValidos({ descripcion: 'x'.repeat(201) })));

caso('CN-12', 'Caja negra', 'RF1', 'Prioridad no seleccionada', 'prioridad ""', ['prioridad'],
  () => validar(datosValidos({ prioridad: '' })));

caso('CN-13', 'Caja negra', 'RF1', 'Prioridad fuera del dominio', 'prioridad "urgente"', ['prioridad'],
  () => validar(datosValidos({ prioridad: 'urgente' })));

caso('CN-14', 'Caja negra', 'RF1', 'Prioridades válidas alta, media y baja', 'alta | media | baja', [[], [], []],
  () => PRIORIDADES.map((p) => validar(datosValidos({ prioridad: p }))));

caso('CN-15', 'Caja negra', 'RF1', 'Fecha límite vacía', 'fecha ""', ['fechaLimite'],
  () => validar(datosValidos({ fechaLimite: '' })));

caso('CN-16', 'Caja negra', 'RF1', 'Fecha inexistente', 'fecha "2027-02-30"', ['fechaLimite'],
  () => validar(datosValidos({ fechaLimite: '2027-02-30' })));

caso('CN-17', 'Caja negra', 'RF1', 'Fecha de ayer (límite inferior − 1)', `fecha ${AYER}`, ['fechaLimite'],
  () => validar(datosValidos({ fechaLimite: AYER })));

caso('CN-18', 'Caja negra', 'RF1', 'Fecha de hoy (límite inferior)', `fecha ${HOY}`, [],
  () => validar(datosValidos({ fechaLimite: HOY })));

caso('CN-19', 'Caja negra', 'RF1', 'Año 2099 válido y 2100 fuera de rango', '"2099-12-31" | "2100-01-01"', [[], ['fechaLimite']],
  () => [validar(datosValidos({ fechaLimite: '2099-12-31' })), validar(datosValidos({ fechaLimite: '2100-01-01' }))]);

caso('CN-20', 'Caja negra', 'RF1', 'Formulario completamente vacío: reporta todos los errores', 'todos los campos vacíos',
  ['fechaLimite', 'prioridad', 'titulo'],
  () => validar({ titulo: '', descripcion: '', prioridad: '', fechaLimite: '' }));

caso('CN-21', 'Caja negra', 'RF1', 'Los espacios sobrantes del título se recortan al guardar', 'título "   Leer   capítulo 3  "', 'Leer capítulo 3',
  () => nuevoGestor().registrar(datosValidos({ titulo: '   Leer   capítulo 3  ' })).tarea.titulo);

/* =========================================================
   CAJA NEGRA · RF2 Modificar tareas
   ========================================================= */

caso('CN-22', 'Caja negra', 'RF2', 'Modificar una tarea pendiente con datos válidos', 'nuevo título "Repasar QSA", prioridad alta',
  { ok: true, titulo: 'Repasar QSA', prioridad: 'alta' },
  () => {
    const g = nuevoGestor();
    const id = g.registrar(datosValidos()).tarea.id;
    const r = g.modificar(id, datosValidos({ titulo: 'Repasar QSA', prioridad: 'alta' }));
    return { ok: r.ok, titulo: g.buscarPorId(id).titulo, prioridad: g.buscarPorId(id).prioridad };
  });

caso('CN-23', 'Caja negra', 'RF2', 'Modificar conservando su propio título (no es duplicado)', 'mismo título, otra fecha', true,
  () => {
    const g = nuevoGestor();
    const id = g.registrar(datosValidos()).tarea.id;
    return g.modificar(id, datosValidos({ fechaLimite: sumarDias(HOY, 5) })).ok;
  });

caso('CN-24', 'Caja negra', 'RF2', 'Modificar con datos inválidos no altera la tarea', 'título "ab"',
  { errores: ['titulo'], titulo: 'Estudiar QSA' },
  () => {
    const g = nuevoGestor();
    const id = g.registrar(datosValidos()).tarea.id;
    const r = g.modificar(id, datosValidos({ titulo: 'ab' }));
    return { errores: camposConError(r), titulo: g.buscarPorId(id).titulo };
  });

caso('CN-25', 'Caja negra', 'RF2', 'Modificar una tarea inexistente', 'id "no-existe"', 'La tarea que intenta modificar no existe.',
  () => nuevoGestor().modificar('no-existe', datosValidos()).errores.general);

caso('CN-26', 'Caja negra', 'RF2', 'Modificar una tarea completada', 'tarea completada', 'No se puede modificar una tarea completada.',
  () => {
    const g = nuevoGestor();
    const id = g.registrar(datosValidos()).tarea.id;
    g.marcarCompletada(id);
    return g.modificar(id, datosValidos({ titulo: 'Otro título' })).errores.general;
  });

/* =========================================================
   CAJA NEGRA · RF3 Marcar tareas completadas
   ========================================================= */

caso('CN-27', 'Caja negra', 'RF3', 'Marcar una tarea pendiente como completada', 'tarea pendiente',
  { ok: true, completada: true, conFecha: true },
  () => {
    const g = nuevoGestor();
    const id = g.registrar(datosValidos()).tarea.id;
    const r = g.marcarCompletada(id);
    return { ok: r.ok, completada: r.tarea.completada, conFecha: typeof r.tarea.fechaCompletado === 'string' };
  });

caso('CN-28', 'Caja negra', 'RF3', 'Marcar una tarea que ya estaba completada', 'tarea completada', 'La tarea ya estaba completada.',
  () => {
    const g = nuevoGestor();
    const id = g.registrar(datosValidos()).tarea.id;
    g.marcarCompletada(id);
    return g.marcarCompletada(id).errores.general;
  });

caso('CN-29', 'Caja negra', 'RF3', 'Marcar una tarea inexistente', 'id "no-existe"', 'La tarea no existe.',
  () => nuevoGestor().marcarCompletada('no-existe').errores.general);

/* =========================================================
   CAJA NEGRA · RF4 Consultar tareas pendientes
   ========================================================= */

const MUESTRA = () => [
  tarea('t1', 'Examen de Estadística', 'alta', sumarDias(HOY, 3)),
  tarea('t2', 'Comprar víveres', 'baja', HOY),
  tarea('t3', 'Informe QSA', 'alta', HOY, false, 'Trazabilidad y McCabe'),
  tarea('t4', 'Pagar luz', 'media', sumarDias(HOY, 1), true),
];

caso('CN-30', 'Caja negra', 'RF4', 'Consultar sin filtros: solo pendientes, por fecha y luego prioridad', 'texto "", prioridad todas',
  ['t3', 't2', 't1'],
  () => ids(FiltroTareas.filtrarPendientes(MUESTRA(), { texto: '', prioridad: 'todas' })));

caso('CN-31', 'Caja negra', 'RF4', 'Filtrar por prioridad alta', 'prioridad alta', ['t3', 't1'],
  () => ids(FiltroTareas.filtrarPendientes(MUESTRA(), { texto: '', prioridad: 'alta' })));

caso('CN-32', 'Caja negra', 'RF4', 'Buscar sin tildes ni mayúsculas', 'texto "ESTADISTICA"', ['t1'],
  () => ids(FiltroTareas.filtrarPendientes(MUESTRA(), { texto: 'ESTADISTICA', prioridad: 'todas' })));

caso('CN-33', 'Caja negra', 'RF4', 'Buscar dentro de la descripción', 'texto "mccabe"', ['t3'],
  () => ids(FiltroTareas.filtrarPendientes(MUESTRA(), { texto: 'mccabe', prioridad: 'todas' })));

caso('CN-34', 'Caja negra', 'RF4', 'Búsqueda sin coincidencias', 'texto "zzz"', [],
  () => ids(FiltroTareas.filtrarPendientes(MUESTRA(), { texto: 'zzz', prioridad: 'todas' })));

caso('CN-35', 'Caja negra', 'RF4', 'Una tarea completada no aparece aunque coincida', 'texto "pagar"', [],
  () => ids(FiltroTareas.filtrarPendientes(MUESTRA(), { texto: 'pagar', prioridad: 'todas' })));

/* =========================================================
   CAJA NEGRA · RNF2 Persistencia de datos
   ========================================================= */

caso('CN-36', 'Caja negra', 'RNF2', 'Las tareas siguen ahí al reabrir la aplicación', 'registrar y crear un gestor nuevo',
  ['Estudiar QSA'],
  () => {
    const memoria = new AlmacenamientoMemoria();
    nuevoGestor(memoria).registrar(datosValidos());
    return nuevoGestor(memoria).obtenerTodas().map((t) => t.titulo);
  });

caso('CN-37', 'Caja negra', 'RNF2', 'El estado completada se conserva al reabrir', 'completar y reabrir', true,
  () => {
    const memoria = new AlmacenamientoMemoria();
    const g = nuevoGestor(memoria);
    const id = g.registrar(datosValidos()).tarea.id;
    g.marcarCompletada(id);
    return nuevoGestor(memoria).buscarPorId(id).completada;
  });

caso('CN-38', 'Caja negra', 'RNF2', 'Datos guardados dañados: la app inicia vacía sin fallar', 'almacenamiento "{no es json"', 0,
  () => nuevoGestor(new AlmacenamientoMemoria({ pruebas: '{no es json' })).obtenerTodas().length);

caso('CN-39', 'Caja negra', 'RNF2', 'Almacenamiento lleno o bloqueado: se informa persistido = false', 'setItem lanza excepción', false,
  () => {
    const lleno = new AlmacenamientoMemoria();
    lleno.setItem = () => { throw new Error('QuotaExceededError'); };
    return nuevoGestor(lleno).registrar(datosValidos()).persistido;
  });

/* =========================================================
   CAJA BLANCA · Módulo 1  Validador.validarTarea  V(G) = 8
   Camino base: 1-2-3-5-7-9-11-13-15
   ========================================================= */

const EXISTENTE = [tarea('x', 'Estudiar QSA', 'media', MANANA)];
const BASE = { titulo: 'Leer capítulo', descripcion: '', prioridad: 'media', fechaLimite: MANANA };

caso('CB-V1', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-5-7-9-11-13-15 (todo válido)', 'datos válidos', [],
  () => validar(BASE, EXISTENTE));
caso('CB-V2', 'Caja blanca', 'Módulo 1', 'Camino 1-2-4-7-9-11-13-15 (título < 3)', 'título "ab"', ['titulo'],
  () => validar({ ...BASE, titulo: 'ab' }, EXISTENTE));
caso('CB-V3', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-4-7-9-11-13-15 (título > 60)', 'título de 61', ['titulo'],
  () => validar({ ...BASE, titulo: 'a'.repeat(61) }, EXISTENTE));
caso('CB-V4', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-5-6-7-9-11-13-15 (título duplicado)', 'título "Estudiar QSA"', ['titulo'],
  () => validar({ ...BASE, titulo: 'Estudiar QSA' }, EXISTENTE));
caso('CB-V5', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-5-7-8-9-11-13-15 (descripción > 200)', 'descripción de 201', ['descripcion'],
  () => validar({ ...BASE, descripcion: 'x'.repeat(201) }, EXISTENTE));
caso('CB-V6', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-5-7-9-10-11-13-15 (prioridad inválida)', 'prioridad "urgente"', ['prioridad'],
  () => validar({ ...BASE, prioridad: 'urgente' }, EXISTENTE));
caso('CB-V7', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-5-7-9-11-12-15 (fecha inválida)', 'fecha "2027-13-01"', ['fechaLimite'],
  () => validar({ ...BASE, fechaLimite: '2027-13-01' }, EXISTENTE));
caso('CB-V8', 'Caja blanca', 'Módulo 1', 'Camino 1-2-3-5-7-9-11-13-14-15 (fecha pasada)', `fecha ${AYER}`, ['fechaLimite'],
  () => validar({ ...BASE, fechaLimite: AYER }, EXISTENTE));

/* =========================================================
   CAJA BLANCA · Módulo 2  FiltroTareas.filtrarPendientes  V(G) = 7
   ========================================================= */

const T_ALTA = tarea('a', 'Informe QSA', 'alta', MANANA);
const T_BAJA = tarea('b', 'Lavar ropa', 'baja', MANANA);
const T_HECHA = tarea('c', 'Pagar luz', 'media', MANANA, true);

caso('CB-F1', 'Caja blanca', 'Módulo 2', 'Camino 1-2-9 (lista vacía)', 'tareas [], todas', [],
  () => ids(FiltroTareas.filtrarPendientes([], { texto: '', prioridad: 'todas' })));
caso('CB-F2', 'Caja blanca', 'Módulo 2', 'Camino 1-2-3-2-9 (tarea completada)', '[completada], todas', [],
  () => ids(FiltroTareas.filtrarPendientes([T_HECHA], { texto: '', prioridad: 'todas' })));
caso('CB-F3', 'Caja blanca', 'Módulo 2', 'Camino 1-2-3-4-6-8-2-9 (sin filtros)', '[alta], todas, ""', ['a'],
  () => ids(FiltroTareas.filtrarPendientes([T_ALTA], { texto: '', prioridad: 'todas' })));
caso('CB-F4', 'Caja blanca', 'Módulo 2', 'Camino 1-2-3-4-5-2-9 (prioridad no coincide)', '[baja], alta', [],
  () => ids(FiltroTareas.filtrarPendientes([T_BAJA], { texto: '', prioridad: 'alta' })));
caso('CB-F5', 'Caja blanca', 'Módulo 2', 'Camino 1-2-3-4-5-6-8-2-9 (prioridad coincide)', '[alta], alta', ['a'],
  () => ids(FiltroTareas.filtrarPendientes([T_ALTA], { texto: '', prioridad: 'alta' })));
caso('CB-F6', 'Caja blanca', 'Módulo 2', 'Camino 1-2-3-4-6-7-2-9 (texto no coincide)', '[alta], todas, "ropa"', [],
  () => ids(FiltroTareas.filtrarPendientes([T_ALTA], { texto: 'ropa', prioridad: 'todas' })));
caso('CB-F7', 'Caja blanca', 'Módulo 2', 'Camino 1-2-3-4-6-7-8-2-9 (texto coincide)', '[alta], todas, "qsa"', ['a'],
  () => ids(FiltroTareas.filtrarPendientes([T_ALTA], { texto: 'qsa', prioridad: 'todas' })));

/* ---------- Ejecución ---------- */

function ejecutarPruebas() {
  return CASOS.map((c) => {
    let obtenido;
    let error = null;
    try {
      obtenido = c.ejecutar();
    } catch (e) {
      error = e.message;
    }
    const aprobado = error === null && JSON.stringify(obtenido) === JSON.stringify(c.esperado);
    return { ...c, obtenido: error ? `Excepción: ${error}` : obtenido, aprobado };
  });
}

if (typeof module !== 'undefined') module.exports = { ejecutarPruebas };
