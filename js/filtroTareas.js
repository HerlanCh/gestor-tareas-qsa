/**
 * filtroTareas.js
 * Consulta y filtro de tareas.
 * Trazabilidad: RF4 (consultar tareas pendientes).
 * Módulo McCabe 2 "Filtro de tareas pendientes": FiltroTareas.filtrarPendientes  ->  V(G) = 5 (convención: una condición compuesta = 1 decisión)
 */
class FiltroTareas {
  /**
   * Devuelve las tareas pendientes que cumplen los criterios, ordenadas por fecha límite.
   * @param {Tarea[]} tareas
   * @param {{texto:string, prioridad:'todas'|'alta'|'media'|'baja'}} criterios
   */
  static filtrarPendientes(tareas, criterios) {
    const texto = normalizarTexto(criterios.texto);                           // nodo 2 (nodo 1 = Inicio)
    const resultado = [];

    for (const tarea of tareas) {                                             // nodo 3 (decisión 1)
      if (tarea.completada) {                                                 // nodo 4 (decisión 2)
        continue;
      }
      if (criterios.prioridad !== 'todas' && tarea.prioridad !== criterios.prioridad) { // nodo 5 (decisión 3)
        continue;
      }
      if (texto !== '' && !normalizarTexto(`${tarea.titulo} ${tarea.descripcion}`).includes(texto)) { // nodo 6 (decisión 4)
        continue;
      }
      resultado.push(tarea);                                                  // nodo 7
    }

    return FiltroTareas.ordenar(resultado);                                   // nodo 8 (nodo 9 = Fin)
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
