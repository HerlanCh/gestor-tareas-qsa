/**
 * filtroTareas.js
 * Consulta y filtro de tareas.
 * Trazabilidad: RF4 (consultar tareas pendientes).
 * Módulo McCabe 2 "Filtro de tareas pendientes": FiltroTareas.filtrarPendientes  ->  V(G) = 7
 */
class FiltroTareas {
  /**
   * Devuelve las tareas pendientes que cumplen los criterios, ordenadas por fecha límite.
   * @param {Tarea[]} tareas
   * @param {{texto:string, prioridad:'todas'|'alta'|'media'|'baja'}} criterios
   */
  static filtrarPendientes(tareas, criterios) {
    const texto = normalizarTexto(criterios.texto);                           // nodo 1
    const resultado = [];

    for (const tarea of tareas) {                                             // nodo 2
      if (tarea.completada) {                                                 // nodo 3
        continue;
      }
      if (criterios.prioridad !== 'todas' && tarea.prioridad !== criterios.prioridad) { // nodos 4 y 5
        continue;
      }
      if (texto !== '' && !normalizarTexto(`${tarea.titulo} ${tarea.descripcion}`).includes(texto)) { // nodos 6 y 7
        continue;
      }
      resultado.push(tarea);                                                  // nodo 8
    }

    return FiltroTareas.ordenar(resultado);                                   // nodo 9
  }

  /** Orden: fecha límite más próxima primero; a igual fecha, mayor prioridad primero. */
  static ordenar(tareas) {
    const peso = { alta: 0, media: 1, baja: 2 };
    return [...tareas].sort(
      (a, b) => a.fechaLimite.localeCompare(b.fechaLimite) || peso[a.prioridad] - peso[b.prioridad],
    );
  }

  /** Historial de completadas, la más reciente primero. */
  static obtenerCompletadas(tareas) {
    return tareas
      .filter((t) => t.completada)
      .sort((a, b) => String(b.fechaCompletado).localeCompare(String(a.fechaCompletado)));
  }

  /** Contadores para la cabecera. */
  static resumen(tareas, hoy = hoyISO()) {
    const r = { pendientes: 0, paraHoy: 0, vencidas: 0, completadas: 0 };
    for (const t of tareas) {
      if (t.completada) { r.completadas += 1; continue; }
      r.pendientes += 1;
      if (t.fechaLimite < hoy) r.vencidas += 1;
      else if (t.fechaLimite === hoy) r.paraHoy += 1;
    }
    return r;
  }
}
