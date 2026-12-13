/**
 * app.js
 * Controlador de la interfaz de usuario (RNF1: interfaz amigable).
 * Conecta el DOM con GestorTareas y FiltroTareas.
 */
const CAMPOS = ['titulo', 'descripcion', 'prioridad', 'fechaLimite'];

class InterfazUsuario {
  constructor(gestor) {
    this.gestor = gestor;
    this.idEdicion = null;
    this.vista = 'pendientes';
    this.criterios = { texto: '', prioridad: 'todas' };
    this.tocados = new Set();
    this.intentoEnvio = false;
    this.instantanea = '';      // contenido del formulario al abrir el modal
    this.origenFoco = null;     // elemento que abrió el modal
    this.modalAbierto = false;
    this.ultimoId = null;       // tarea recién guardada (para devolver el foco)

    const $ = (id) => document.getElementById(id);
    this.el = {
      form: $('formTarea'),
      modal: $('modalTarea'),
      btnNueva: $('btnNueva'),
      btnCerrarModal: $('btnCerrarModal'),
      btnVacioNueva: $('btnVacioNueva'),
      tituloFormulario: $('tituloFormulario'),
      resumenErrores: $('resumenErrores'),
      titulo: $('titulo'),
      descripcion: $('descripcion'),
      fecha: $('fechaLimite'),
      contTitulo: $('contTitulo'),
      contDescripcion: $('contDescripcion'),
      txtGuardar: $('txtGuardar'),
      btnCancelar: $('btnCancelar'),
      fechaHoy: $('fechaHoy'),
      statPendientes: $('statPendientes'),
      statHoy: $('statHoy'),
      statVencidas: $('statVencidas'),
      statCompletadas: $('statCompletadas'),
      pillPendientes: $('pillPendientes'),
      pillCompletadas: $('pillCompletadas'),
      filtros: $('filtros'),
      filtroTexto: $('filtroTexto'),
      info: $('infoResultados'),
      lista: $('listaTareas'),
      vacio: $('estadoVacio'),
      vacioTitulo: $('vacioTitulo'),
      vacioTexto: $('vacioTexto'),
      btnLimpiarFiltros: $('btnLimpiarFiltros'),
      toasts: $('toasts'),
      plantilla: $('plantillaTarea'),
    };

    this.prepararFormulario();
    this.enlazarEventos();
    this.renderizar();
  }

  /* ---------- Formulario (RF1 / RF2) ---------- */

  prepararFormulario() {
    const hoy = hoyISO();
    this.el.fecha.min = hoy;
    this.el.fecha.max = `${LIMITES.ANIO_MAX}-12-31`;
    const texto = formatearFechaLarga(hoy);
    this.el.fechaHoy.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);
    this.limpiarFormulario();
  }

  leerFormulario() {
    const marcado = this.el.form.querySelector('input[name="prioridad"]:checked');
    return {
      titulo: this.el.titulo.value,
      descripcion: this.el.descripcion.value,
      prioridad: marcado ? marcado.value : '',
      fechaLimite: this.el.fecha.value,
    };
  }

  limpiarFormulario() {
    this.el.form.reset();
    this.el.form.querySelector('input[name="prioridad"][value="media"]').checked = true;
    this.tocados.clear();
    this.intentoEnvio = false;
    CAMPOS.forEach((c) => this.mostrarError(c, ''));
    this.el.resumenErrores.hidden = true;
    this.actualizarContadores();
  }

  actualizarContadores() {
    const pintar = (nodo, largo, max) => {
      nodo.textContent = `${largo}/${max}`;
      nodo.classList.toggle('contador--cerca', largo >= max * 0.9);
    };
    pintar(this.el.contTitulo, this.el.titulo.value.length, LIMITES.TITULO_MAX);
    pintar(this.el.contDescripcion, this.el.descripcion.value.length, LIMITES.DESCRIPCION_MAX);
  }

  mostrarError(campo, mensaje) {
    const contenedor = this.el.form.querySelector(`[data-campo="${campo}"]`);
    const parrafo = document.getElementById(`error${campo.charAt(0).toUpperCase()}${campo.slice(1)}`);
    contenedor.classList.toggle('campo--error', Boolean(mensaje));
    parrafo.textContent = mensaje || '';
    contenedor.querySelectorAll('input, textarea').forEach((n) => {
      if (mensaje) n.setAttribute('aria-invalid', 'true');
      else n.removeAttribute('aria-invalid');
    });
  }

  /** Validación en vivo: solo muestra errores de campos ya tocados (o tras intentar guardar). */
  validarEnVivo() {
    const r = Validador.validarTarea(this.leerFormulario(), this.gestor.obtenerTodas(), this.idEdicion);
    CAMPOS.forEach((c) => {
      const visible = this.intentoEnvio || this.tocados.has(c);
      this.mostrarError(c, visible ? r.errores[c] : '');
    });
    if (this.intentoEnvio) this.pintarResumen(r.errores);
    return r;
  }

  pintarResumen(errores) {
    const n = Object.keys(errores).length;
    this.el.resumenErrores.hidden = n === 0;
    this.el.resumenErrores.textContent = n === 1
      ? 'Revisa 1 campo marcado en rojo.'
      : `Revisa los ${n} campos marcados en rojo.`;
  }

  enfocarPrimerError(errores) {
    const primero = CAMPOS.find((c) => errores[c]);
    if (!primero) return;
    const nodo = primero === 'prioridad'
      ? this.el.form.querySelector('input[name="prioridad"]:checked') || this.el.form.querySelector('input[name="prioridad"]')
      : this.el.form.querySelector(`[data-campo="${primero}"] input, [data-campo="${primero}"] textarea`);
    nodo.focus();
  }

  guardar(evento) {
    evento.preventDefault();
    this.intentoEnvio = true;
    const enEdicion = this.idEdicion !== null;
    const datos = this.leerFormulario();
    const r = enEdicion ? this.gestor.modificar(this.idEdicion, datos) : this.gestor.registrar(datos);

    if (!r.ok) {
      if (r.errores.general) {
        this.notificar(r.errores.general, 'error');
        this.cerrarModal();
        this.renderizar();
        return;
      }
      CAMPOS.forEach((c) => this.mostrarError(c, r.errores[c]));
      this.pintarResumen(r.errores);
      this.enfocarPrimerError(r.errores);
      this.el.form.classList.remove('sacudir');
      void this.el.form.offsetWidth;
      this.el.form.classList.add('sacudir');
      return;
    }

    this.notificar(enEdicion ? 'Cambios guardados.' : 'Tarea registrada.', 'ok');
    if (!r.persistido) {
      this.notificar('No se pudo guardar en el navegador. Los cambios se perderán al cerrar.', 'error');
    }
    this.ultimoId = r.tarea.id;
    if (this.vista !== 'pendientes') this.cambiarVista('pendientes');
    this.renderizar(r.tarea.id);
    this.cerrarModal();
  }

  /* ---------- Modal ---------- */

  hayCambios() {
    return JSON.stringify(this.leerFormulario()) !== this.instantanea;
  }

  /** @param {HTMLElement} origen botón que abre el modal (recibe el foco al cerrar). */
  abrirModal(origen) {
    const modal = this.el.modal;
    this.origenFoco = origen || this.el.btnNueva;
    this.modalAbierto = true;
    this.ultimoId = null;
    this.instantanea = JSON.stringify(this.leerFormulario());
    modal.classList.remove('cerrando');
    if (!modal.open) modal.showModal();
    this.el.titulo.focus();
    const fin = this.el.titulo.value.length;
    this.el.titulo.setSelectionRange(fin, fin);
  }

  /** Cierra con animación; el evento 'close' restablece el formulario. */
  cerrarModal() {
    const modal = this.el.modal;
    if (!modal.open || modal.classList.contains('cerrando')) return;
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducir) { modal.close(); this.alCerrarModal(); return; }
    modal.classList.add('cerrando');
    let hecho = false;
    const terminar = () => {
      if (hecho) return;
      hecho = true;
      modal.classList.remove('cerrando');
      modal.close();
      this.alCerrarModal();
    };
    modal.addEventListener('animationend', (e) => { if (e.target === modal) terminar(); }, { once: true });
    setTimeout(terminar, 320);
  }

  /** Se ejecuta una sola vez por cierre (también si el navegador cierra el diálogo por su cuenta). */
  alCerrarModal() {
    if (!this.modalAbierto) return;
    this.modalAbierto = false;
    this.salirEdicion();
    // Devolver el foco a quien abrió el modal; si se volvió a pintar, a su tarjeta.
    let destino = this.origenFoco && this.origenFoco.isConnected ? this.origenFoco : null;
    if (!destino && this.ultimoId) {
      destino = this.el.lista.querySelector(`[data-id="${this.ultimoId}"] .tarea__editar`);
    }
    if (!destino || destino.hidden) destino = this.el.btnNueva;
    destino.focus({ preventScroll: true });
    this.origenFoco = null;
  }

  nuevaTarea(origen) {
    this.salirEdicion();
    this.abrirModal(origen);
  }

  /* ---------- Edición (RF2) ---------- */

  editar(id, origen) {
    const tarea = this.gestor.buscarPorId(id);
    if (!tarea || tarea.completada) {
      this.notificar('Esta tarea ya no se puede editar.', 'error');
      this.renderizar();
      return;
    }
    this.limpiarFormulario();
    this.idEdicion = id;
    this.el.titulo.value = tarea.titulo;
    this.el.descripcion.value = tarea.descripcion;
    this.el.form.querySelector(`input[name="prioridad"][value="${tarea.prioridad}"]`).checked = true;
    this.el.fecha.value = tarea.fechaLimite;
    this.el.tituloFormulario.textContent = 'Editar tarea';
    this.el.txtGuardar.textContent = 'Guardar cambios';
    CAMPOS.forEach((c) => this.tocados.add(c));
    this.actualizarContadores();
    this.validarEnVivo();
    this.marcarTarjetaEnEdicion();
    this.abrirModal(origen);
  }

  salirEdicion() {
    this.idEdicion = null;
    this.el.tituloFormulario.textContent = 'Nueva tarea';
    this.el.txtGuardar.textContent = 'Registrar tarea';
    this.limpiarFormulario();
    this.marcarTarjetaEnEdicion();
  }

  marcarTarjetaEnEdicion() {
    this.el.lista.querySelectorAll('.tarea').forEach((li) => {
      li.classList.toggle('tarea--editando', li.dataset.id === this.idEdicion);
    });
  }

  /* ---------- Completar (RF3) ---------- */

  completar(id, boton) {
    const r = this.gestor.marcarCompletada(id);
    if (!r.ok) {
      this.notificar(r.errores.general, 'error');
      this.renderizar();
      return;
    }
    if (this.idEdicion === id) this.salirEdicion();
    const li = boton.closest('.tarea');
    li.classList.add('tarea--hecha', 'tarea--saliendo');
    this.notificar(`«${r.tarea.titulo}» completada.`, 'ok');
    if (!r.persistido) this.notificar('No se pudo guardar en el navegador.', 'error');
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => this.renderizar(), reducir ? 0 : 420);
  }

  /* ---------- Listado y filtro (RF4) ---------- */

  cambiarVista(vista) {
    this.vista = vista;
    document.querySelectorAll('.pestana').forEach((b) => {
      const activa = b.dataset.vista === vista;
      b.classList.toggle('activa', activa);
      b.setAttribute('aria-selected', String(activa));
    });
  }

  cambiarPrioridad(prioridad) {
    this.criterios.prioridad = prioridad;
    document.querySelectorAll('.chip').forEach((c) => {
      const activo = c.dataset.prioridad === prioridad;
      c.classList.toggle('activo', activo);
      c.setAttribute('aria-pressed', String(activo));
    });
  }

  hayFiltros() {
    return this.criterios.prioridad !== 'todas' || normalizarTexto(this.criterios.texto) !== '';
  }

  renderizar(idResaltar = null) {
    const hoy = hoyISO();
    const todas = this.gestor.obtenerTodas();
    const resumen = FiltroTareas.resumen(todas, hoy);

    this.el.statPendientes.textContent = resumen.pendientes;
    this.el.statHoy.textContent = resumen.paraHoy;
    this.el.statVencidas.textContent = resumen.vencidas;
    this.el.statCompletadas.textContent = resumen.completadas;
    this.el.pillPendientes.textContent = resumen.pendientes;
    this.el.pillCompletadas.textContent = resumen.completadas;
    this.el.statVencidas.parentElement.classList.toggle('stat--alerta', resumen.vencidas > 0);

    const pendientes = this.vista === 'pendientes';
    const lista = pendientes
      ? this.gestor.consultarPendientes(this.criterios)
      : FiltroTareas.obtenerCompletadas(todas);

    this.el.filtros.hidden = !pendientes;
    this.el.lista.replaceChildren(...lista.map((t) => this.crearTarjeta(t, hoy)));

    // Texto informativo
    if (pendientes && this.hayFiltros()) {
      this.el.info.textContent = `Mostrando ${lista.length} de ${resumen.pendientes} tareas pendientes.`;
    } else {
      this.el.info.textContent = '';
    }

    // Estado vacío
    this.el.vacio.hidden = lista.length > 0;
    this.el.btnLimpiarFiltros.hidden = true;
    this.el.btnVacioNueva.hidden = true;
    if (lista.length === 0) {
      if (!pendientes) {
        this.el.vacioTitulo.textContent = 'Aún no completas tareas';
        this.el.vacioTexto.textContent = 'Cuando marques una tarea como completada aparecerá aquí.';
      } else if (this.hayFiltros()) {
        this.el.vacioTitulo.textContent = 'Sin resultados';
        this.el.vacioTexto.textContent = 'Ninguna tarea pendiente coincide con el filtro.';
        this.el.btnLimpiarFiltros.hidden = false;
      } else {
        this.el.vacioTitulo.textContent = 'Todo al día';
        this.el.vacioTexto.textContent = 'No tienes tareas pendientes.';
        this.el.btnVacioNueva.hidden = false;
      }
    }

    this.marcarTarjetaEnEdicion();
    if (idResaltar) {
      const li = this.el.lista.querySelector(`[data-id="${idResaltar}"]`);
      if (li) li.classList.add('tarea--nueva');
    }
  }

  crearTarjeta(tarea, hoy) {
    const li = this.el.plantilla.content.firstElementChild.cloneNode(true);
    li.dataset.id = tarea.id;
    li.classList.add(`tarea--${tarea.prioridad}`);

    li.querySelector('.tarea__titulo').textContent = tarea.titulo;
    const desc = li.querySelector('.tarea__desc');
    desc.textContent = tarea.descripcion;
    desc.hidden = tarea.descripcion === '';

    const badge = li.querySelector('.badge');
    badge.textContent = ETIQUETA_PRIORIDAD[tarea.prioridad];
    badge.classList.add(`badge--${tarea.prioridad}`);

    const fechaTxt = li.querySelector('.fecha__txt');
    const relativo = li.querySelector('.relativo');
    const check = li.querySelector('.tarea__check');
    const editar = li.querySelector('.tarea__editar');

    if (tarea.completada) {
      li.classList.add('tarea--hecha');
      check.disabled = true;
      check.setAttribute('aria-label', 'Tarea completada');
      editar.remove();
      fechaTxt.textContent = `Límite: ${formatearFechaCorta(tarea.fechaLimite)}`;
      const dia = hoyISO(new Date(tarea.fechaCompletado));
      relativo.textContent = `Completada el ${formatearFechaCorta(dia)}`;
      relativo.classList.add('relativo--ok');
    } else {
      check.setAttribute('aria-label', `Marcar «${tarea.titulo}» como completada`);
      editar.setAttribute('aria-label', `Editar «${tarea.titulo}»`);
      fechaTxt.textContent = formatearFechaCorta(tarea.fechaLimite);
      const dias = diasEntre(hoy, tarea.fechaLimite);
      if (dias < 0) {
        const n = Math.abs(dias);
        relativo.textContent = `Vencida hace ${n} ${n === 1 ? 'día' : 'días'}`;
        relativo.classList.add('relativo--vencida');
        li.classList.add('tarea--vencida');
      } else if (dias === 0) {
        relativo.textContent = 'Vence hoy';
        relativo.classList.add('relativo--hoy');
      } else if (dias === 1) {
        relativo.textContent = 'Vence mañana';
        relativo.classList.add('relativo--pronto');
      } else {
        relativo.textContent = `Faltan ${dias} días`;
      }
    }
    return li;
  }

  /* ---------- Notificaciones ---------- */

  notificar(mensaje, tipo = 'ok') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${tipo}`;
    const icono = document.createElement('span');
    icono.className = 'toast__icono';
    icono.setAttribute('aria-hidden', 'true');
    icono.textContent = tipo === 'ok' ? '✓' : '!';
    const texto = document.createElement('span');
    texto.textContent = mensaje;
    toast.append(icono, texto);
    this.el.toasts.append(toast);
    setTimeout(() => toast.classList.add('toast--saliendo'), 3200);
    setTimeout(() => toast.remove(), 3600);
  }

  /* ---------- Eventos ---------- */

  enlazarEventos() {
    this.el.form.addEventListener('submit', (e) => this.guardar(e));

    // Modal: abrir, cerrar (botones, Escape o clic en el fondo)
    this.el.btnNueva.addEventListener('click', () => this.nuevaTarea(this.el.btnNueva));
    this.el.btnVacioNueva.addEventListener('click', () => this.nuevaTarea(this.el.btnVacioNueva));
    this.el.btnCancelar.addEventListener('click', () => this.cerrarModal());
    this.el.btnCerrarModal.addEventListener('click', () => this.cerrarModal());
    this.el.modal.addEventListener('cancel', (e) => { e.preventDefault(); this.cerrarModal(); });
    this.el.modal.addEventListener('close', () => this.alCerrarModal());
    let pulsoFondo = false;
    this.el.modal.addEventListener('pointerdown', (e) => { pulsoFondo = e.target === this.el.modal; });
    this.el.modal.addEventListener('click', (e) => {
      if (!pulsoFondo || e.target !== this.el.modal) return;
      if (!this.hayCambios()) { this.cerrarModal(); return; }
      // Hay datos sin guardar: no se descartan con un clic accidental.
      this.el.form.classList.remove('sacudir');
      void this.el.form.offsetWidth;
      this.el.form.classList.add('sacudir');
    });

    // Validación en vivo
    const alEscribir = (campo) => () => {
      this.actualizarContadores();
      if (this.tocados.has(campo) || this.intentoEnvio) this.validarEnVivo();
    };
    const alSalir = (campo) => () => { this.tocados.add(campo); this.validarEnVivo(); };
    this.el.titulo.addEventListener('input', alEscribir('titulo'));
    this.el.titulo.addEventListener('blur', alSalir('titulo'));
    this.el.descripcion.addEventListener('input', alEscribir('descripcion'));
    this.el.descripcion.addEventListener('blur', alSalir('descripcion'));
    this.el.fecha.addEventListener('change', alSalir('fechaLimite'));
    this.el.fecha.addEventListener('blur', alSalir('fechaLimite'));
    this.el.form.querySelectorAll('input[name="prioridad"]').forEach((r) => {
      r.addEventListener('change', alSalir('prioridad'));
    });

    // Atajos de fecha
    this.el.form.querySelectorAll('.atajo').forEach((b) => {
      b.addEventListener('click', () => {
        this.el.fecha.value = sumarDias(hoyISO(), Number(b.dataset.dias));
        this.tocados.add('fechaLimite');
        this.validarEnVivo();
      });
    });

    // Atajo de teclado: N abre "Nueva tarea"
    document.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey || this.el.modal.open) return;
      const t = e.target;
      if (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      e.preventDefault();
      this.nuevaTarea();
    });

    // Acciones sobre las tarjetas (delegación)
    this.el.lista.addEventListener('click', (e) => {
      const check = e.target.closest('.tarea__check');
      const editar = e.target.closest('.tarea__editar');
      if (check && !check.disabled) this.completar(check.closest('.tarea').dataset.id, check);
      if (editar) this.editar(editar.closest('.tarea').dataset.id, editar);
    });

    // Pestañas
    document.querySelectorAll('.pestana').forEach((b) => {
      b.addEventListener('click', () => { this.cambiarVista(b.dataset.vista); this.renderizar(); });
    });

    // Filtros (RF4)
    this.el.filtroTexto.addEventListener('input', () => {
      this.criterios.texto = this.el.filtroTexto.value.slice(0, 50);
      this.renderizar();
    });
    document.querySelectorAll('.chip').forEach((c) => {
      c.addEventListener('click', () => { this.cambiarPrioridad(c.dataset.prioridad); this.renderizar(); });
    });
    this.el.btnLimpiarFiltros.addEventListener('click', () => {
      this.el.filtroTexto.value = '';
      this.criterios.texto = '';
      this.cambiarPrioridad('todas');
      this.renderizar();
    });

    // RNF2: si otra pestaña modifica los datos, recargar
    window.addEventListener('storage', (e) => {
      if (e.key === this.gestor.repositorio.clave) {
        this.gestor.recargar();
        this.renderizar();
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const gestor = new GestorTareas(new RepositorioTareas());
  window.app = new InterfazUsuario(gestor);
});
