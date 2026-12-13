/**
 * validador.js
 * Reglas de validación de los datos de una tarea.
 * Trazabilidad: RF1 (registrar) y RF2 (modificar).
 * Módulo McCabe 1 "Gestión de tareas": Validador.validarTarea  ->  V(G) = 7 (convención: una condición compuesta = 1 decisión)
 */
class Validador {
  /**
   * Valida los datos de una tarea.
   * @param {object} datos        {titulo, descripcion, prioridad, fechaLimite}
   * @param {Tarea[]} tareas      tareas existentes (para detectar duplicados)
   * @param {string|null} idExcluir  id de la tarea que se edita (no se compara consigo misma)
   * @returns {{valido:boolean, errores:object, datos:object}}
   */
  static validarTarea(datos, tareas = [], idExcluir = null) {
    const errores = {};                                                       // nodo 2 (nodo 1 = Inicio)
    const titulo = limpiarTexto(datos.titulo);
    const descripcion = limpiarTexto(datos.descripcion);

    if (titulo.length < LIMITES.TITULO_MIN || titulo.length > LIMITES.TITULO_MAX) { // nodo 3 (decisión 1)
      errores.titulo = `El título es obligatorio y debe tener entre ${LIMITES.TITULO_MIN} y ${LIMITES.TITULO_MAX} caracteres.`; // nodo 4
    } else if (Validador.existeDuplicado(titulo, tareas, idExcluir)) {        // nodo 5 (decisión 2)
      errores.titulo = 'Ya existe una tarea pendiente con ese título.';      // nodo 6
    }

    if (descripcion.length > LIMITES.DESCRIPCION_MAX) {                       // nodo 7 (decisión 3)
      errores.descripcion = `La descripción no puede superar ${LIMITES.DESCRIPCION_MAX} caracteres.`; // nodo 8
    }

    if (!PRIORIDADES.includes(datos.prioridad)) {                             // nodo 9 (decisión 4)
      errores.prioridad = 'Seleccione una prioridad: alta, media o baja.';    // nodo 10
    }

    if (!esFechaISO(datos.fechaLimite)) {                                     // nodo 11 (decisión 5)
      errores.fechaLimite = 'Ingrese una fecha límite válida.';               // nodo 12
    } else if (datos.fechaLimite < hoyISO()) {                                // nodo 13 (decisión 6)
      errores.fechaLimite = 'La fecha límite no puede ser anterior a hoy.';   // nodo 14
    }

    return {                                                                  // nodo 15 (nodo 16 = Fin)
      valido: Object.keys(errores).length === 0,
      errores,
      datos: { titulo, descripcion, prioridad: datos.prioridad, fechaLimite: datos.fechaLimite },
    };
  }

  /** true si otra tarea PENDIENTE ya usa el mismo título (sin distinguir mayúsculas ni tildes). */
  static existeDuplicado(titulo, tareas, idExcluir) {
    const clave = normalizarTexto(titulo);
    return tareas.some(
      (t) => t.id !== idExcluir && !t.completada && normalizarTexto(t.titulo) === clave,
    );
  }
}
