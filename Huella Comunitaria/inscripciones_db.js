document.addEventListener("DOMContentLoaded", function () {
  const btnInscribir = document.getElementById("btn-confirmar-inscripcion");
  if (!btnInscribir) return;

  btnInscribir.addEventListener("click", async function (event) {
    event.stopImmediatePropagation(); // Evita duplicar con localStorage en script.js

    const sesion = JSON.parse(localStorage.getItem("hc_sesion_activa"));
    if (!sesion) {
      alert("Para inscribirte primero debes iniciar sesión o darte de alta.");
      window.location.href = "login.html";
      return;
    }

    // Toma el título de la variable global de script.js o del título del modal
    const tituloActividad = (typeof actividadActual !== "undefined" && actividadActual)
      ? actividadActual
      : (document.getElementById("modal-titulo")?.textContent.trim() || "");

    const tipoActividad = (typeof tipoActual !== "undefined" && tipoActual)
      ? tipoActual
      : "convocatoria";

    try {
      const respuesta = await fetch("api/inscribir.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuario: sesion.id_usuario || null,
          correo: sesion.correo,
          actividad: tituloActividad,
          tipo: tipoActividad
        })
      });

      const resultado = await respuesta.json();

      // Usa la notificación flotante existente en tu diseño o alert
      const notif = document.getElementById("notificacion");
      const notifTexto = document.getElementById("notificacion-texto");
      if (notif && notifTexto) {
        notifTexto.textContent = resultado.mensaje;
        notif.classList.remove("oculto");
        setTimeout(() => notif.classList.add("oculto"), 3500);
      } else {
        alert(resultado.mensaje);
      }

      if (resultado.exito && typeof cerrarModal === "function") {
        cerrarModal();
      }
    } catch (error) {
      alert("Error al conectar con el servidor para guardar la inscripción.");
    }
  }, true);
});