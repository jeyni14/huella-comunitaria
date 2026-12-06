// FUNCIONES DE NAVEGACIÓN, MODAL Y SESIÓN
window.mostrarApartado = function (idApartado, enlaceClic) {
  document.querySelectorAll(".apartado").forEach(sec => sec.classList.add("oculto"));
  const destino = document.getElementById(idApartado);
  if (destino) destino.classList.remove("oculto");

  document.querySelectorAll("nav .nav-link").forEach(link => link.classList.remove("activo"));
  if (enlaceClic) enlaceClic.classList.add("activo");
};

window.irA = function (idApartado) {
  const enlace = document.querySelector(`nav .nav-link[onclick*="'${idApartado}'"]`);
  window.mostrarApartado(idApartado, enlace);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.abrirModal = function (titulo, tipo, imagen, descripcion, fecha, lugar, cupo, idActividad = null) {
  window.actividadActual = titulo;
  window.tipoActual = tipo;
  window.actividadIdActual = idActividad;

  // Soporta tanto el modal de index.html (#modal-actividad) como el de convocatorias.html (#modal-info)
  const modal = document.getElementById("modal-actividad") || document.getElementById("modal-info");
  if (!modal) return;

  const imgEl = document.getElementById("modal-imagen") || document.getElementById("modal-img");
  const descEl = document.getElementById("modal-descripcion") || document.getElementById("modal-desc");
  const cupoEl = document.getElementById("modal-cupo") || document.getElementById("modal-cupos");

  if (imgEl) imgEl.src = imagen;
  if (document.getElementById("modal-titulo")) document.getElementById("modal-titulo").textContent = titulo;
  if (descEl) descEl.textContent = descripcion;
  if (document.getElementById("modal-fecha")) document.getElementById("modal-fecha").textContent = fecha;
  if (document.getElementById("modal-lugar")) document.getElementById("modal-lugar").textContent = lugar;
  if (cupoEl) cupoEl.textContent = cupo;

  modal.classList.remove("oculto");
};

window.cerrarModal = function () {
  const m1 = document.getElementById("modal-actividad");
  const m2 = document.getElementById("modal-info");
  if (m1) m1.classList.add("oculto");
  if (m2) m2.classList.add("oculto");
};

function mostrarNotificacion(texto) {
  const notif = document.getElementById("notificacion");
  const notifTexto = document.getElementById("notificacion-texto");
  if (notif && notifTexto) {
    notifTexto.textContent = texto;
    notif.classList.remove("oculto");
    setTimeout(() => notif.classList.add("oculto"), 3500);
  } else {
    alert(texto);
  }
}

// GESTIÓN DE CONVOCATORIAS (CRUD MAESTROS)
window.listaConvocatoriasCache = [];

window.cargarConvocatorias = async function () {
  const contenedor = document.getElementById("grid-convocatorias");
  if (!contenedor) return;

  const sesion = JSON.parse(localStorage.getItem("hc_sesion_activa"));
  const esMaestro = sesion && sesion.rol === "maestro";

  const panelMaestro = document.getElementById("panel-maestro-convocatorias");
  if (panelMaestro) {
    panelMaestro.classList.toggle("oculto", !esMaestro);
  }

  try {
    const res = await fetch("api/actividades.php");
    const data = await res.json();

    if (!data.exito) {
      contenedor.innerHTML = `<p style="text-align:center;">No se pudieron cargar las convocatorias.</p>`;
      return;
    }

    window.listaConvocatoriasCache = data.actividades || [];

    if (window.listaConvocatoriasCache.length === 0) {
      contenedor.innerHTML = `<p style="text-align:center; grid-column: 1/-1;">Aún no hay convocatorias registradas. ${esMaestro ? 'Usa el botón "+ Nueva Convocatoria" para crear la primera.' : ''}</p>`;
      return;
    }

    const imagenPorDefecto = "https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?q=80&w=400";

    contenedor.innerHTML = window.listaConvocatoriasCache.map(act => {
      const completada = act.estado === "completada";
      const tituloEsc = (act.titulo || "").replace(/'/g, "\\'");
      const descEsc = (act.descripcion || "").replace(/'/g, "\\'").replace(/\n/g, " ");
      const lugarEsc = (act.ubicacion || "").replace(/'/g, "\\'");

      const botonesMaestro = esMaestro ? `
        <div style="display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap;" onclick="event.stopPropagation();">
          <button type="button" onclick="abrirFormConvocatoria(${act.id})" style="flex:1; background:#2b6cb0; padding:7px; font-size:0.85rem;">✏️ Editar</button>
          ${!completada ? `<button type="button" onclick="completarConvocatoria(${act.id})" style="flex:1; background:#d97706; padding:7px; font-size:0.85rem;">✅ Completar</button>` : ''}
          <button type="button" onclick="eliminarConvocatoria(${act.id})" style="flex:1; background:#c53030; padding:7px; font-size:0.85rem;">🗑️ Eliminar</button>
        </div>
      ` : "";

      return `
        <article class="tarjeta interactiva" style="width: 100%; margin: 0; ${completada ? 'opacity: 0.82; border-bottom-color: #718096;' : ''}"
          onclick="abrirModal('${tituloEsc}', 'convocatoria', '${imagenPorDefecto}', '${descEsc}', '${act.fecha}', '${lugarEsc}', '${act.cupo} voluntarios', ${act.id})">
          <img src="${imagenPorDefecto}" alt="${act.titulo}" class="imagen-tarjeta">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <h3 style="margin: 6px 0;">${act.titulo}</h3>
            <span style="padding:3px 9px; border-radius:12px; font-size:0.75rem; font-weight:bold; color:white; background:${completada ? '#718096' : '#276749'};">
              ${completada ? 'Completada' : 'Activa'}
            </span>
          </div>
          <p>${act.descripcion}</p>
          <p style="font-size:0.88rem; margin:4px 0;"><strong>📅 Fecha:</strong> ${act.fecha} | <strong>👥 Cupo:</strong> ${act.cupo}</p>
          <span class="etiqueta-clic">📍 ${act.ubicacion} • Clic para detalles</span>
          ${botonesMaestro}
        </article>
      `;
    }).join("");
  } catch (err) {
    contenedor.innerHTML = `<p style="text-align:center; color:#c53030;">Error al conectar con la base de datos de convocatorias.</p>`;
  }
};

window.abrirFormConvocatoria = function (idEditar = null) {
  const modal = document.getElementById("modal-form-convocatoria");
  const tituloModal = document.getElementById("titulo-form-convocatoria");
  const form = document.getElementById("form-convocatoria");
  if (!modal || !form) return;

  form.reset();
  document.getElementById("conv-id").value = "";

  if (idEditar) {
    const act = window.listaConvocatoriasCache.find(a => Number(a.id) === Number(idEditar));
    if (act) {
      tituloModal.textContent = "✏️ Editar Convocatoria";
      document.getElementById("conv-id").value = act.id;
      document.getElementById("conv-titulo").value = act.titulo;
      document.getElementById("conv-descripcion").value = act.descripcion;
      document.getElementById("conv-fecha").value = act.fecha;
      document.getElementById("conv-ubicacion").value = act.ubicacion;
      document.getElementById("conv-cupo").value = act.cupo;
    }
  } else {
    tituloModal.textContent = "➕ Nueva Convocatoria";
  }

  modal.classList.remove("oculto");
};

window.cerrarFormConvocatoria = function () {
  const modal = document.getElementById("modal-form-convocatoria");
  if (modal) modal.classList.add("oculto");
};

window.completarConvocatoria = async function (id) {
  const sesion = JSON.parse(localStorage.getItem("hc_sesion_activa"));
  if (!sesion || sesion.rol !== "maestro") return;

  if (!confirm("¿Marcar esta convocatoria como completada?")) return;

  try {
    const res = await fetch("api/actividades.php", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, accion: "completar", rol: sesion.rol })
    });
    const data = await res.json();
    mostrarNotificacion(data.mensaje);
    if (data.exito) window.cargarConvocatorias();
  } catch (err) {
    mostrarNotificacion("Error al actualizar el estado.");
  }
};

window.eliminarConvocatoria = async function (id) {
  const sesion = JSON.parse(localStorage.getItem("hc_sesion_activa"));
  if (!sesion || sesion.rol !== "maestro") return;

  if (!confirm("¿Seguro que deseas eliminar esta convocatoria? Esta acción no se puede deshacer.")) return;

  try {
    const res = await fetch("api/actividades.php", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, rol: sesion.rol })
    });
    const data = await res.json();
    mostrarNotificacion(data.mensaje);
    if (data.exito) window.cargarConvocatorias();
  } catch (err) {
    mostrarNotificacion("Error al eliminar la convocatoria.");
  }
};

// INICIALIZACIÓN GENERAL
document.addEventListener("DOMContentLoaded", function () {
  const sesion = JSON.parse(localStorage.getItem("hc_sesion_activa"));
  const navUsuario = document.getElementById("nav-usuario");
  if (sesion && navUsuario) {
    const etiquetaRol = sesion.rol === "maestro" ? " (Maestro)" : "";
    navUsuario.innerHTML = `
      <span class="usuario-activo">👤 ${sesion.nombre}${etiquetaRol}</span>
      <a href="#" onclick="localStorage.removeItem('hc_sesion_activa'); location.reload(); return false;">Salir</a>
    `;
  }

  // Cargar convocatorias
  window.cargarConvocatorias();

  // Guardar formulario de Crear / Editar Convocatoria
  const formConv = document.getElementById("form-convocatoria");
  if (formConv) {
    formConv.addEventListener("submit", async function (e) {
      e.preventDefault();
      const sesionActual = JSON.parse(localStorage.getItem("hc_sesion_activa"));
      if (!sesionActual || sesionActual.rol !== "maestro") {
        mostrarNotificacion("Solo los maestros pueden guardar convocatorias.");
        return;
      }

      const idEditar = document.getElementById("conv-id").value;
      const metodo = idEditar ? "PUT" : "POST";

      const payload = {
        id: idEditar ? Number(idEditar) : null,
        rol: sesionActual.rol,
        titulo: document.getElementById("conv-titulo").value,
        descripcion: document.getElementById("conv-descripcion").value,
        fecha: document.getElementById("conv-fecha").value,
        ubicacion: document.getElementById("conv-ubicacion").value,
        cupo: Number(document.getElementById("conv-cupo").value)
      };

      try {
        const res = await fetch("api/actividades.php", {
          method: metodo,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        mostrarNotificacion(data.mensaje);

        if (data.exito) {
          window.cerrarFormConvocatoria();
          window.cargarConvocatorias();
        }
      } catch (err) {
        mostrarNotificacion("Error al conectar con el servidor.");
      }
    });
  }

  // Cargar maestros y calendario
  const listaMaestros = document.getElementById("lista-maestros");
  if (listaMaestros && listaMaestros.innerHTML.trim() === "") {
    const maestros = [
      { nombre: "Prof. Carlos Mendoza", especialidad: "Ecología y Reforestación" },
      { nombre: "Mtra. Laura Gómez", especialidad: "Gestión Ambiental y Reciclaje" },
      { nombre: "Ing. Roberto Sánchez", especialidad: "Desarrollo Comunitario" }
    ];
    listaMaestros.innerHTML = maestros.map(m => `
      <article class="tarjeta">
        <h3>${m.nombre}</h3>
        <p><strong>Especialidad:</strong> ${m.especialidad}</p>
      </article>
    `).join("");
  }

  // Botón confirmar inscripción
  const btnInscribir = document.getElementById("btn-confirmar-inscripcion");
  if (btnInscribir) {
    btnInscribir.addEventListener("click", async function (event) {
      event.stopImmediatePropagation();

      const sesionActual = JSON.parse(localStorage.getItem("hc_sesion_activa"));
      if (!sesionActual) {
        alert("Para inscribirte primero debes iniciar sesión o darte de alta.");
        window.location.href = "login.html";
        return;
      }

      const tituloActividad = window.actividadActual ||
        (document.getElementById("modal-titulo")?.textContent.trim() || "");
      const tipoActividad = window.tipoActual || "convocatoria";

      try {
        const respuesta = await fetch("api/inscribir.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: sesionActual.id || sesionActual.id_usuario || null,
            id_usuario: sesionActual.id || sesionActual.id_usuario || null,
            id_actividad: window.actividadIdActual || null,
            correo: sesionActual.correo,
            actividad: tituloActividad,
            tipo: tipoActividad
          })
        });

        const resultado = await respuesta.json();
        mostrarNotificacion(resultado.mensaje);

        if (resultado.exito) {
          window.cerrarModal();
        }
      } catch (error) {
        alert("Error al conectar con el servidor para guardar la inscripción.");
      }
    }, true);
  }
});

// REGISTRO E INICIO DE SESIÓN
window.toggleEspecialidad = function () {
  const rol = document.getElementById("reg-rol")?.value;
  const campoEsp = document.getElementById("campo-especialidad");
  if (campoEsp) {
    campoEsp.classList.toggle("oculto", rol !== "maestro");
  }
};

document.addEventListener("DOMContentLoaded", function () {
  const formRegistro = document.getElementById("form-registro");
  if (formRegistro) {
    formRegistro.addEventListener("submit", async function (e) {
      e.preventDefault();
      const msg = document.getElementById("mensaje-registro");
      const datos = {
        nombre: document.getElementById("nombre").value,
        correo: document.getElementById("reg-correo").value,
        rol: document.getElementById("reg-rol").value,
        especialidad: document.getElementById("reg-especialidad")?.value || "",
        password: document.getElementById("reg-password").value
      };

      try {
        const res = await fetch("api/registro.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos)
        });
        const resultado = await res.json();
        if (msg) msg.textContent = resultado.mensaje;

        if (resultado.exito) {
          localStorage.setItem("hc_sesion_activa", JSON.stringify(resultado.usuario));
          setTimeout(() => window.location.href = "index.html", 1200);
        }
      } catch (err) {
        if (msg) msg.textContent = "Error al conectar con el servidor.";
      }
    });
  }

  const formLogin = document.getElementById("form-login");
  if (formLogin) {
    formLogin.addEventListener("submit", async function (e) {
      e.preventDefault();
      const msg = document.getElementById("mensaje-login");
      const datos = {
        correo: document.getElementById("login-correo").value,
        password: document.getElementById("login-password").value
      };

      try {
        const res = await fetch("api/login.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos)
        });
        const resultado = await res.json();
        if (msg) msg.textContent = resultado.mensaje;

        if (resultado.exito) {
          localStorage.setItem("hc_sesion_activa", JSON.stringify(resultado.usuario));
          setTimeout(() => window.location.href = "index.html", 1200);
        }
      } catch (err) {
        if (msg) msg.textContent = "Error al conectar con el servidor.";
      }
    });
  }
});
