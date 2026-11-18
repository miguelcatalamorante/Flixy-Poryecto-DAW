
/*
    FIXLY - USUARIO ACTUAL
    HITO 2
*/

document.addEventListener('DOMContentLoaded', () => {

    // Recuperar la sesión del usuario
    const usuario = window.FixlyUsuarios?.obtenerSesion();

    if (!usuario || !usuario.nombre) {
        console.warn('No se ha encontrado una sesión activa.');
        return;
    }

    // Nombre completo y primer nombre
    const nombreCompleto = usuario.nombre.trim();
    const primerNombre = nombreCompleto.split(/\s+/)[0];

    // Iniciales del usuario
    const iniciales = nombreCompleto
        .split(/\s+/)
        .slice(0, 2)
        .map(nombre => nombre.charAt(0).toUpperCase())
        .join('');

    // Actualizar nombre de la cabecera
    document.querySelectorAll('.profile-name').forEach(elemento => {
        elemento.textContent = nombreCompleto;
    });

    // Actualizar avatar
    document.querySelectorAll('.nav-user .avatar').forEach(elemento => {
        elemento.textContent = iniciales;
    });

    // Actualizar saludo del Dashboard
    const saludo = document.getElementById('saludo-usuario');

    if (saludo) {
        saludo.textContent = `Hola, ${primerNombre}`;
    } 

});
