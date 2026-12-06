//  FUNCIONES DE NAVEGACIÓN, MODAL Y SESIÓN (Respaldo)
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

window.abrirModal = function (titulo, tipo, imagen, descripcion, fecha, lugar, cupo) {
 window.actividadActual = titulo;
 window.tipoActual = tipo;

 const modal = document.getElementById("modal-actividad");
 if (!modal) return;

 if (document.getElementById("modal-imagen")) document.getElementById("modal-imagen").src = imagen;
 if (document.getElementById("modal-titulo")) document.getElementById("modal-titulo").textContent = titulo;
 if (document.getElementById("modal-descripcion")) document.getElementById("modal-descripcion").textContent = descripcion;
 if (document.getElementById("modal-fecha")) document.getElementById("modal-fecha").textContent = fecha;
 if (document.getElementById("modal-lugar")) document.getElementById("modal-lugar").textContent = lugar;
 if (document.getElementById("modal-cupo")) document.getElementById("modal-cupo").textContent = cupo;

 modal.classList.remove("oculto");
};

window.cerrarModal = function () {
 const modal = document.getElementById("modal-actividad");
 if (modal) modal.classList.add("oculto");
};

// GUARDADO DE INSCRIPCIONES EN MYSQL
document.addEventListener("DOMContentLoaded", function () {
 // Mostrar usuario activo en la barra superior si inició sesión
 const sesion = JSON.parse(localStorage.getItem("hc_sesion_activa"));
 const navUsuario = document.getElementById("nav-usuario");
 if (sesion && navUsuario) {
 navUsuario.innerHTML = `
 <span class="usuario-activo">👤 ${sesion.nombre}</span>
 <a href="#" onclick="localStorage.removeItem('hc_sesion_activa'); location.reload(); return false;">Salir</a>
 `;
 }

 // Cargar maestros y calendario si el contenedor existe y está vacío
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

 // Botón de confirmar inscripción hacia MySQL
 const btnInscribir = document.getElementById("btn-confirmar-inscripcion");
 if (!btnInscribir) return;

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
 id_usuario: sesionActual.id_usuario || null,
 correo: sesionActual.correo,
 actividad: tituloActividad,
 tipo: tipoActividad
 })
 });

 const resultado = await respuesta.json();

 const notif = document.getElementById("notificacion");
 const notifTexto = document.getElementById("notificacion-texto");
 if (notif && notifTexto) {
 notifTexto.textContent = resultado.mensaje;
 notif.classList.remove("oculto");
 setTimeout(() => notif.classList.add("oculto"), 3500);
 } else {
 alert(resultado.mensaje);
 }

 if (resultado.exito) {
 window.cerrarModal();
 }
 } catch (error) {
 alert("Error al conectar con el servidor para guardar la inscripción.");
 }
 }, true);
});

// REGISTRO E INICIO DE SESIÓN CON MYSQL
window.toggleEspecialidad = function () {
 const rol = document.getElementById("reg-rol")?.value;
 const campoEsp = document.getElementById("campo-especialidad");
 if (campoEsp) {
 campoEsp.classList.toggle("oculto", rol !== "maestro");
 }
};

document.addEventListener("DOMContentLoaded", function () {
 // Formulario de Registro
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

 // Formulario de Login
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