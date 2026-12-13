/**
 * tarea.js
 * Clase de dominio: representa una tarea personal.
 * Trazabilidad: RF1, RF2, RF3, RF4.
 */
class Tarea {
  constructor({
    id = generarId(),
    titulo,
    descripcion = '',
    prioridad,
    fechaLimite,
    completada = false,
    fechaCreacion = new Date().toISOString(),
    fechaModificacion = null,
    fechaCompletado = null,
  }) {
    this.id = id;
    this.titulo = titulo;
    this.descripcion = descripcion;
    this.prioridad = prioridad;
    this.fechaLimite = fechaLimite;
    this.completada = completada;
    this.fechaCreacion = fechaCreacion;
    this.fechaModificacion = fechaModificacion;
    this.fechaCompletado = fechaCompletado;
  }

  /** RF2: actualiza los datos editables de la tarea. */
  actualizar({ titulo, descripcion, prioridad, fechaLimite }) {
    this.titulo = titulo;
    this.descripcion = descripcion;
    this.prioridad = prioridad;
    this.fechaLimite = fechaLimite;
    this.fechaModificacion = new Date().toISOString();
  }

  /** RF3: marca la tarea como completada. */
  completar() {
    this.completada = true;
    this.fechaCompletado = new Date().toISOString();
  }

  /** Una tarea pendiente está vencida si su fecha límite ya pasó. */
  estaVencida(hoy = hoyISO()) {
    return !this.completada && this.fechaLimite < hoy;
  }

  /** RNF2: reconstruye una tarea leída del almacenamiento. */
  static desdeJSON(obj) {
    return new Tarea(obj);
  }
}
