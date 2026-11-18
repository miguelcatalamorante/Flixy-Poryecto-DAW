
// ======================================
// FIXLY - REGISTRO DE USUARIOS
// HITO 2
// ======================================

// Elementos del formulario

const form = document.querySelector('#registro-form');
const nombre = document.querySelector('#nombre');
const email = document.querySelector('#email');
const telefono = document.querySelector('#telefono');
const password = document.querySelector('#password');
const togglePassword = document.querySelector('.toggle-password');
const message = document.querySelector('#form-message');


// ======================================
// MOSTRAR / OCULTAR EL OJO
// ======================================

function actualizarOjo() {

    const tieneTexto = password.value.length > 0;

    togglePassword.hidden = !tieneTexto;

    if (!tieneTexto) {

        password.type = 'password';

        togglePassword.setAttribute('aria-pressed', 'false');

        togglePassword.setAttribute(
            'aria-label',
            'Mostrar contraseña'
        );
    }

    actualizarIcono();
}


// ======================================
// ACTUALIZAR ICONO
// ======================================

function actualizarIcono() {

    const visible = password.type === 'text';

    togglePassword.innerHTML = visible
        ? `<svg viewBox="0 0 24 24" aria-hidden="true">
             <path d="M3 3l18 18"/>
             <path d="M10.6 6.1A11 11 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-4 4.4"/>
             <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.5 6 10 6c1.4 0 2.7-.3 3.9-.8"/>
             <path d="M10 10a3 3 0 0 0 4 4"/>
           </svg>`
        : `<svg viewBox="0 0 24 24" aria-hidden="true">
             <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/>
             <circle cx="12" cy="12" r="3"/>
           </svg>`;
}


// ======================================
// EVENTO MOSTRAR CONTRASEÑA
// ======================================

togglePassword.addEventListener('click', () => {

    const mostrar = password.type === 'password';

    password.type = mostrar ? 'text' : 'password';

    togglePassword.setAttribute(
        'aria-pressed',
        String(mostrar)
    );

    togglePassword.setAttribute(
        'aria-label',
        mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'
    );

    actualizarIcono();
});


// ======================================
// MOSTRAR ERRORES PERSONALIZADOS
// ======================================

function setError(input, texto) {

    const error = document.querySelector(
        `#${input.id}-error`
    );

    error.textContent = texto;

    input.setAttribute(
        'aria-invalid',
        texto ? 'true' : 'false'
    );

    if (texto) {
        input.setAttribute('aria-describedby', error.id);
    } else {
        input.removeAttribute('aria-describedby');
    }
}


// ======================================
// VALIDACIONES AVANZADAS
// ======================================

// Se ejecutan en input, blur y submit

const validarRegistro = FixlyValidacion.iniciar(form, [

    {
        input: nombre,
        regla: 'nombre'
    },
    {
        input: email,
        regla: 'email'
    },
    {
        input: telefono,
        regla: 'telefono'
    },
    {
        input: password,
        regla: 'passwordRegistro'
    }

]);


// ======================================
// ENVIAR FORMULARIO
// ======================================

form.addEventListener('submit', (event) => {

    event.preventDefault();

    message.classList.remove('success');

    // 1. Validamos todos los campos
    if (!validarRegistro()) {

        message.textContent = 'Revisa los campos marcados.';

        return;
    }

    // 2. Obtenemos el tipo de usuario seleccionado
    const tipoUsuario = form.querySelector(
        'input[name="tipoUsuario"]:checked'
    )?.value || 'cliente';

    // 3. Registramos el usuario
    const resultado = FixlyUsuarios.registrar({

        nombre: nombre.value,
        email: email.value,
        telefono: telefono.value,
        tipoUsuario: tipoUsuario,
        password: password.value

    });

    // 4. Si el correo ya existe, mostramos error
    if (!resultado.ok) {

        message.textContent = resultado.mensaje;

        if (resultado.mensaje.includes('correo')) {

            setError(email, resultado.mensaje);

            email.focus();
        }

        return;
    }

    // 5. Cuenta registrada correctamente
    message.classList.add('success');

    message.textContent =
        'Cuenta creada correctamente. Ya puedes iniciar sesión.';

    form.reset();

    actualizarOjo();

    // Redirigir al login
    setTimeout(() => {

        window.location.href = 'login.html';

    }, 900);

});


// ======================================
// VALIDACIONES EN TIEMPO REAL
// ======================================

password.addEventListener('input', actualizarOjo);

[nombre, email, telefono, password].forEach(campo => {

    campo.addEventListener('input', () => {

        message.textContent = '';

        message.classList.remove('success');

    });

});


// ======================================
// ESTADO INICIAL
// ======================================

actualizarOjo();
