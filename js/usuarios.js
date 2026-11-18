
/*
    FIXLY - BASE DE DATOS SIMULADA
    HITO 2 - JavaScript Vanilla

    Utilizamos un array de objetos y localStorage
    para guardar usuarios de demostración.

    IMPORTANTE: No utilizar contraseñas reales.
*/

window.FixlyUsuarios = (() => {

    const CLAVE_USUARIOS = 'fixly_usuarios_demo';
    const CLAVE_SESION = 'fixly_sesion_demo';


    // =====================================
    // OBTENER USUARIOS REGISTRADOS
    // =====================================

    function obtenerUsuarios() {

        try {
            const datos = localStorage.getItem(CLAVE_USUARIOS);

            const usuarios = JSON.parse(datos || '[]');

            return Array.isArray(usuarios) ? usuarios : [];

        } catch (error) {

            console.error('Error al obtener usuarios:', error);
            return [];

        }
    }


    // =====================================
    // REGISTRAR UN USUARIO
    // =====================================

    function registrar(datos) {

        const usuarios = obtenerUsuarios();

        const email = datos.email.trim().toLowerCase();

        // Comprobamos si el correo ya existe
        const existe = usuarios.some(usuario =>
            usuario.email === email
        );

        if (existe) {
            return {
                ok: false,
                mensaje: 'Este correo ya está registrado.'
            };
        }

        // Creamos el objeto del nuevo usuario
        const nuevoUsuario = {
            id: Date.now().toString(36) +
                Math.random().toString(36).slice(2, 8),
            nombre: datos.nombre.trim(),
            email: email,
            telefono: datos.telefono.trim(),
            tipoUsuario: datos.tipoUsuario,
            password: datos.password
        };

        // Añadimos el objeto al array
        usuarios.push(nuevoUsuario);

        // Guardamos el array actualizado
        try {

            localStorage.setItem(
                CLAVE_USUARIOS,
                JSON.stringify(usuarios)
            );

        } catch (error) {

            return {
                ok: false,
                mensaje: 'No se pudo guardar la cuenta.'
            };
        }

        return {
            ok: true,
            usuario: nuevoUsuario
        };
    }


    // =====================================
    // INICIAR SESIÓN
    // =====================================

    function iniciarSesion(email, password) {

        const usuarios = obtenerUsuarios();

        const emailNormalizado = email.trim().toLowerCase();

        // Buscamos un usuario con esas credenciales
        const usuario = usuarios.find(usuario =>
            usuario.email === emailNormalizado &&
            usuario.password === password
        );

        if (!usuario) {
            return {
                ok: false,
                mensaje: 'El correo o la contraseña no son correctos.'
            };
        }

        // Guardamos los datos básicos de la sesión
        try {

            sessionStorage.setItem(
                CLAVE_SESION,
                JSON.stringify({
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email,
                    tipoUsuario: usuario.tipoUsuario
                })
            );

        } catch (error) {

            return {
                ok: false,
                mensaje: 'No se pudo iniciar la sesión.'
            };
        }

        return {
            ok: true,
            usuario: usuario
        };
    }


    // =====================================
    // CONSULTAR SESIÓN
    // =====================================

    function obtenerSesion() {

        try {
            const datos = sessionStorage.getItem(CLAVE_SESION);

            return JSON.parse(datos || 'null');

        } catch (error) {
            return null;
        }
    }


    // =====================================
    // CERRAR SESIÓN
    // =====================================

    function cerrarSesion() {

        sessionStorage.removeItem(CLAVE_SESION);

    }


    // Funciones disponibles en otros archivos
    return {
        obtenerUsuarios,
        registrar,
        iniciarSesion,
        obtenerSesion,
        cerrarSesion
    };

})();
