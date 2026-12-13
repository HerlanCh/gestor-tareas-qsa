/**
 * repositorio.js
 * Persistencia de datos (RNF2) sobre localStorage.
 */
class RepositorioTareas {
  constructor(almacenamiento = window.localStorage, clave = 'qsa.gestorTareas.v1') {
    this.almacenamiento = almacenamiento;
    this.clave = clave;
  }

  /** Lee las tareas guardadas. Si los datos faltan o están dañados devuelve []. */
  cargar() {
    try {
      const crudo = this.almacenamiento.getItem(this.clave);
      if (!crudo) return [];
      const lista = JSON.parse(crudo);
      if (!Array.isArray(lista)) return [];
      return lista
        .filter((o) => o && typeof o.id === 'string' && typeof o.titulo === 'string')
        .map(Tarea.desdeJSON);
    } catch (error) {
      console.warn('No se pudieron leer las tareas guardadas:', error);
      return [];
    }
  }

  /** Guarda todas las tareas. Devuelve false si el almacenamiento no está disponible o está lleno. */
  guardar(tareas) {
    try {
      this.almacenamiento.setItem(this.clave, JSON.stringify(tareas));
      return true;
    } catch (error) {
      console.warn('No se pudieron guardar las tareas:', error);
      return false;
    }
  }
}

/** Almacenamiento en memoria con la misma interfaz que localStorage (usado en las pruebas). */
class AlmacenamientoMemoria {
  constructor(inicial = {}) { this.datos = { ...inicial }; }
  getItem(clave) { return Object.prototype.hasOwnProperty.call(this.datos, clave) ? this.datos[clave] : null; }
  setItem(clave, valor) { this.datos[clave] = String(valor); }
  removeItem(clave) { delete this.datos[clave]; }
}
