
// ======================================
// FIXLY - INICIO DE SESIÓN
// HITO 2
// ======================================

// Elementos del formulario

const form = document.querySelector('#login-form');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const ojo = document.querySelector('.toggle-password');
const mensaje = document.querySelector('#form-message');


// ======================================
// VALIDACIONES
// ======================================

const validar = FixlyValidacion.iniciar(form, [

    {
        input: email,
        regla: 'email'
    },

    {
        input: password,
        regla: 'passwordLogin'
    }

]);


// ======================================
// MOSTRAR / OCULTAR CONTRASEÑA
// ======================================

function actualizarOjo() {

    ojo.style.display = password.value ? 'flex' : 'none';

    if (!password.value) {

        password.type = 'password';

        ojo.setAttribute('aria-pressed', 'false');

        ojo.setAttribute(
            'aria-label',
            'Mostrar contraseña'
        );
    }
}

password.addEventListener('input', actualizarOjo);

actualizarOjo();


ojo.addEventListener('click', () => {

    const mostrar = password.type === 'password';

    password.type = mostrar ? 'text' : 'password';

    ojo.setAttribute(
        'aria-pressed',
        String(mostrar)
    );

    ojo.setAttribute(
        'aria-label',
        mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'
    );

});


// ======================================
// INICIAR SESIÓN
// ======================================

form.addEventListener('submit', (event) => {

    event.preventDefault();

    mensaje.textContent = '';

    mensaje.classList.remove('success');

    // 1. Validar los campos
    if (!validar()) {

        mensaje.textContent = 'Revisa los campos marcados.';

        return;
    }

    // 2. Buscar el usuario registrado
    const resultado = FixlyUsuarios.iniciarSesion(
        email.value,
        password.value
    );

    // 3. Comprobar credenciales
    if (!resultado.ok) {

        mensaje.textContent = resultado.mensaje;

        return;
    }

    // 4. Inicio de sesión correcto
    mensaje.classList.add('success');

    mensaje.textContent = '¡Bienvenido a FIXLY!';

    // 5. Acceder al Dashboard
    window.location.href = 'index.html';

});


// ======================================
// LIMPIAR ERRORES AL ESCRIBIR
// ======================================

[email, password].forEach(campo => {

    campo.addEventListener('input', () => {

        mensaje.textContent = '';

        mensaje.classList.remove('success');

    });

});


// ======================================
// ACCESO CON GOOGLE
// ======================================

document.querySelector('#google-login')?.addEventListener(
    'click',
    () => {

        mensaje.textContent =
            'El acceso con Google requiere configurar autenticación real.';

    }
);
