/**
 * gestorTareas.js
 * Lógica de negocio del sistema (módulo "Gestión de tareas").
 * Trazabilidad: RF1, RF2, RF3, RF4, RNF2.
 */
class GestorTareas {
  constructor(repositorio) {
    this.repositorio = repositorio;
    this.tareas = repositorio.cargar();
  }

  /** Vuelve a leer del almacenamiento (por ejemplo si otra pestaña cambió los datos). */
  recargar() {
    this.tareas = this.repositorio.cargar();
  }

  obtenerTodas() {
    return [...this.tareas];
  }

  buscarPorId(id) {
    return this.tareas.find((t) => t.id === id) || null;
  }

  /** RF1: registrar una tarea nueva. */
  registrar(datos) {
    const resultado = Validador.validarTarea(datos, this.tareas, null);
    if (!resultado.valido) {
      return { ok: false, errores: resultado.errores };
    }
    const tarea = new Tarea(resultado.datos);
    this.tareas.push(tarea);
    return { ok: true, tarea, persistido: this.repositorio.guardar(this.tareas) };
  }

  /** RF2: modificar una tarea pendiente existente. */
  modificar(id, datos) {
    const tarea = this.buscarPorId(id);
    if (!tarea) {
      return { ok: false, errores: { general: 'La tarea que intenta modificar no existe.' } };
    }
    if (tarea.completada) {
      return { ok: false, errores: { general: 'No se puede modificar una tarea completada.' } };
    }
    const resultado = Validador.validarTarea(datos, this.tareas, id);
    if (!resultado.valido) {
      return { ok: false, errores: resultado.errores };
    }
    tarea.actualizar(resultado.datos);
    return { ok: true, tarea, persistido: this.repositorio.guardar(this.tareas) };
  }

  /** RF3: marcar una tarea como completada. */
  marcarCompletada(id) {
    const tarea = this.buscarPorId(id);
    if (!tarea) {
      return { ok: false, errores: { general: 'La tarea no existe.' } };
    }
    if (tarea.completada) {
      return { ok: false, errores: { general: 'La tarea ya estaba completada.' } };
    }
    tarea.completar();
    return { ok: true, tarea, persistido: this.repositorio.guardar(this.tareas) };
  }

  /** RF4: consultar tareas pendientes con filtros. */
  consultarPendientes(criterios = { texto: '', prioridad: 'todas' }) {
    return FiltroTareas.filtrarPendientes(this.tareas, criterios);
  }
}
