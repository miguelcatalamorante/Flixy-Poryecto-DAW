// Datos simulados del Hito 2. No proceden de una base de datos real.
window.FIXLY_DATA = Object.freeze({
  categorias: [
    { id: 'fontaneria', nombre: 'Fontanería', clase: 'plumbing', icono: 'droplet', palabras: 'tuberias fugas grifos' },
    { id: 'electricidad', nombre: 'Electricidad', clase: 'electricity', icono: 'zap', palabras: 'enchufes instalaciones luz' },
    { id: 'informatica', nombre: 'Informática', clase: 'computing', icono: 'laptop', palabras: 'ordenadores redes reparaciones' },
    { id: 'pintura', nombre: 'Pintura', clase: 'painting', icono: 'palette', palabras: 'paredes techos' },
    { id: 'limpieza', nombre: 'Limpieza', clase: 'cleaning', icono: 'sparkles', palabras: 'hogar oficinas' },
    { id: 'mudanzas', nombre: 'Mudanzas', clase: 'moving', icono: 'truck', palabras: 'transporte traslado' }
  ],
  solicitudes: [
    { id: 1, titulo: 'Reparar fuga en grifo de cocina', categoria: 'fontaneria', estado: 'Abierta', ubicacion: 'Madrid, Chamberí', fecha: 'Publicado hoy', ofertas: 4, enlace: 'detalle.html' }
  ]
});
