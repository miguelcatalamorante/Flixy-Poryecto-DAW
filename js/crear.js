
// ======================================
// FIXLY - CREAR SOLICITUD
// ======================================

const form = document.querySelector('#crear-form');
const categoria = document.querySelector('#categoria');
const titulo = document.querySelector('#titulo');
const descripcion = document.querySelector('#descripcion');
const presupuestoMin = document.querySelector('#presupuesto-min');
const presupuestoMax = document.querySelector('#presupuesto-max');
const ubicacion = document.querySelector('#ubicacion');
const message = document.querySelector('#crear-message');

const imagenes = document.querySelector('#imagenes');
const preview = document.querySelector('#image-preview');
const uploadBox = document.querySelector('#upload-box');


// ======================================
// 1. SELECCIONAR CATEGORIA DESDE INDEX
// ======================================

// Ejemplo: crear.html?categoria=electricidad

const parametros = new URLSearchParams(window.location.search);
const categoriaURL = parametros.get('categoria');

const categoriasDisponibles = [
    'fontaneria',
    'electricidad',
    'informatica',
    'pintura',
    'limpieza',
    'mudanzas'
];

// Solo seleccionar categorías válidas

if (categoriaURL && categoriasDisponibles.includes(categoriaURL)) {
    categoria.value = categoriaURL;
}


// 2. VALIDACIONES EN TIEMPO REAL (input y blur)
const fecha = document.querySelector('#fecha');
fecha.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
const campos = [
    { input: titulo, regla: 'titulo' },
    { input: descripcion, regla: 'descripcion' },
    { input: presupuestoMin, regla: 'presupuestoMin' },
    { input: presupuestoMax, regla: 'presupuestoMax' },
    { input: ubicacion, regla: 'ubicacion' },
    { input: fecha, regla: 'fecha' }
];
const validarCrear = FixlyValidacion.iniciar(form, campos);
presupuestoMin.addEventListener('input', () => {
    if (presupuestoMax.value) {
       FixlyValidacion.mostrar(presupuestoMax,
         Number(presupuestoMax.value) < Number(presupuestoMin.value)
         ? 'El máximo debe ser igual o mayor que el mínimo.' : '');
    }
});
form.addEventListener('submit', event => {
    event.preventDefault();
    message.classList.remove('success');
    if (!validarCrear() || document.querySelector('#imagenes-error').textContent) {
        message.textContent='Revisa los campos del formulario.';
        return;
    }
    message.classList.add('success');
    message.textContent='Solicitud validada. El envío al servidor se añadirá en el próximo hito.';
});
campos.forEach(({input})=>input.addEventListener('input',()=>{
    message.textContent='';message.classList.remove('success');
}));

// ======================================
// 5. PREVISUALIZAR IMAGENES
// ======================================

let imagenesActuales = [];

function mostrarImagenes(archivos) {

    // Limpiar vistas previas anteriores
    imagenesActuales.forEach(url => URL.revokeObjectURL(url));
    imagenesActuales = [];
    preview.replaceChildren();

    const error = document.querySelector('#imagenes-error');

    // Máximo 5 imágenes, 10 MB por imagen
    const lista = Array.from(archivos);

    if (lista.length > 5) {
        error.textContent = 'Puedes subir un máximo de 5 imágenes.';
        imagenes.value = '';
        return;
    }

    const validos = lista.every(archivo =>
        ['image/jpeg', 'image/png'].includes(archivo.type) &&
        archivo.size <= 10 * 1024 * 1024
    );

    if (!validos) {
        error.textContent = 'Utiliza imágenes JPG o PNG de hasta 10 MB.';
        imagenes.value = '';
        return;
    }

    error.textContent = '';

    lista.forEach(archivo => {

        const url = URL.createObjectURL(archivo);
        imagenesActuales.push(url);

        const imagen = document.createElement('img');
        imagen.src = url;
        imagen.alt = 'Vista previa de ' + archivo.name;

        preview.appendChild(imagen);
    });

}


// ======================================
// 6. SELECCIONAR ARCHIVOS
// ======================================

imagenes.addEventListener('change', () => {
    mostrarImagenes(imagenes.files);
});


// ======================================
// 7. ARRASTRAR IMAGENES
// ======================================

uploadBox.addEventListener('dragover', (event) => {
    event.preventDefault();
    uploadBox.classList.add('drag-over');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('drag-over');
});

uploadBox.addEventListener('drop', (event) => {

    event.preventDefault();
    uploadBox.classList.remove('drag-over');

    if (event.dataTransfer.files.length > 0) {
        imagenes.files = event.dataTransfer.files;
        mostrarImagenes(imagenes.files);
    }

});

window.addEventListener('pagehide', () => {
    imagenesActuales.forEach(url => URL.revokeObjectURL(url));
});
