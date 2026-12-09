document.addEventListener("DOMContentLoaded", () => {

    const campana = document.querySelector("#notificaciones");
    const perfil = document.querySelector("#boton-perfil");

    const panelNotificaciones =
        document.querySelector("#panel-notificaciones");

    const panelPerfil =
        document.querySelector("#panel-perfil");

    if (!campana || !perfil) return;

    const usuario = window.FixlyUsuarios.obtenerSesion();

    const cerrarSesion = document.querySelector("#cerrar-sesion");
    const punto = document.querySelector(".notification-dot");
    const marcarLeidas = document.querySelector("#marcar-leidas");

    const clave = "fixly_notificaciones_" + (usuario?.id || "invitado");

    // Mostrar información del usuario actual

    if (usuario) {
        document.querySelector("#perfil-nombre").textContent =
            usuario.nombre;

        document.querySelector("#perfil-email").textContent =
            usuario.email;
    } else {
        document.querySelector("#perfil-email").textContent =
            "No has iniciado sesión";

        cerrarSesion.textContent = "Iniciar sesión";
    }

    // Recuperar estado de las notificaciones

function actualizarNotificaciones() {
    const cantidad = Number(localStorage.getItem(clave)) || 0;

    punto.hidden = cantidad === 0;
    punto.textContent = cantidad > 9 ? "9+" : cantidad;

    campana.setAttribute(
        "aria-label",
        `Notificaciones: ${cantidad} pendientes`
    );
}

actualizarNotificaciones();

window.addEventListener("storage", actualizarNotificaciones);
    // Cerrar los desplegables

    function cerrarPaneles() {
        panelNotificaciones.hidden = true;
        panelPerfil.hidden = true;

        campana.setAttribute("aria-expanded", "false");
        perfil.setAttribute("aria-expanded", "false");
    }

    // Abrir o cerrar un desplegable

    function alternarPanel(panel, boton) {
        const abrir = panel.hidden;

        cerrarPaneles();

        panel.hidden = !abrir;
        boton.setAttribute("aria-expanded", String(abrir));
    }

    campana.addEventListener("click", () => {
        alternarPanel(panelNotificaciones, campana);
    });

    perfil.addEventListener("click", () => {
        alternarPanel(panelPerfil, perfil);
    });

    // Marcar notificaciones como leídas

  marcarLeidas.addEventListener("click", () => {
    localStorage.setItem(clave, "0");
    actualizarNotificaciones();

    marcarLeidas.textContent = "Notificaciones leídas";
});

    // Cerrar sesión y volver al login

    cerrarSesion.addEventListener("click", () => {
        window.FixlyUsuarios.cerrarSesion();
        window.location.href = "login.html";
    });

    // Cerrar al pulsar fuera

    document.addEventListener("click", evento => {
        if (!evento.target.closest(".nav-user")) {
            cerrarPaneles();
        }
    });

    // Accesibilidad mediante teclado

    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape") {
            const botonActivo = !panelPerfil.hidden
                ? perfil
                : !panelNotificaciones.hidden
                    ? campana
                    : null;

            cerrarPaneles();
            botonActivo?.focus();
        }
    });
function mostrarAvisos() {

    const key = 'fixly_avisos_' +
        (usuario?.id || 'invitado');

    const avisos = JSON.parse(
        localStorage.getItem(key) || '[]'
    );

    let lista = document.querySelector('#avisos-reales');

    if (!lista) {

        lista = document.createElement('div');
        lista.id = 'avisos-reales';

        panelNotificaciones.insertBefore(
            lista,
            marcarLeidas
        );
    }

    lista.replaceChildren();

    avisos.forEach(aviso => {

        const enlace = document.createElement('a');
        enlace.href = aviso.enlace;
        enlace.className = 'notification-item';

        const titulo = document.createElement('strong');
        titulo.textContent = aviso.titulo;

        const mensaje = document.createElement('small');
        mensaje.textContent = aviso.mensaje;

        enlace.append(titulo, mensaje);
        lista.append(enlace);
    });
}

mostrarAvisos();

window.addEventListener('storage', mostrarAvisos);
window.addEventListener('pageshow', mostrarAvisos);
});