// FIXLY - Dashboard: renderizado de mockData con DOM nativo.
const datos = window.FIXLY_DATA;
const servicios = document.querySelector('.services-grid');
const solicitudes = document.querySelector('#requests-list');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const searchMessage = document.querySelector('#search-message');
const iconos = {
  droplet:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',
  zap:'<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
  laptop:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m9 9-3 3 3 3m6-6 3 3-3 3"/>',
  palette:'<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4 2 2 0 0 1 1-4h2a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/>',
  sparkles:'<path d="m12 2 1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2Z"/>',
  truck:'<rect x="2" y="6" width="12" height="11" rx="1"/><path d="M14 10h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'
};
const normalizar = texto => texto.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
function renderCategorias(filtro='') {
  servicios.replaceChildren();
  const resultado = datos.categorias.filter(c => normalizar(c.nombre+' '+c.palabras).includes(normalizar(filtro)));
  resultado.forEach(c => {
    const enlace=document.createElement('a');
    enlace.className='service-card';
    enlace.href='crear.html?categoria='+encodeURIComponent(c.id);
    enlace.dataset.service=c.id;
    const icono=document.createElement('span');
    icono.className='service-icon '+c.clase;
    icono.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+iconos[c.icono]+'</svg>';
    const nombre=document.createElement('strong'); nombre.textContent=c.nombre;
    const flecha=document.createElement('span'); flecha.className='card-arrow';flecha.setAttribute('aria-hidden','true');flecha.textContent='›';
    enlace.append(icono,nombre,flecha);servicios.append(enlace);
  });
  searchMessage.textContent=filtro.trim() ? resultado.length ? `Se encontraron ${resultado.length} servicios.` : 'No se encontraron servicios con ese nombre.' : '';
}
function renderSolicitudes() {
  solicitudes.replaceChildren();
  datos.solicitudes.forEach(s => {
    const card=document.createElement('article');card.className='request-card';
    const principal=document.createElement('a');principal.className='request-main';principal.href=s.enlace;
    const icono=document.createElement('span');icono.className='request-icon';icono.textContent='🔧';
    const info=document.createElement('div');info.className='request-info';
    const fila=document.createElement('div');fila.className='request-title-row';
    const titulo=document.createElement('h3');titulo.textContent=s.titulo;
    const estado=document.createElement('span');estado.className='request-status';estado.textContent=s.estado;
    fila.append(titulo,estado);
    const meta=document.createElement('div');meta.className='request-meta';
    const lugar=document.createElement('span');lugar.textContent='⌖ '+s.ubicacion;
    const fecha=document.createElement('span');fecha.textContent='◷ '+s.fecha;
    meta.append(lugar,fecha);info.append(fila,meta);principal.append(icono,info);
    const ofertas=document.createElement('a');ofertas.className='request-offers';ofertas.href=s.enlace;
    ofertas.setAttribute('aria-label',`Ver ${s.ofertas} ofertas de esta solicitud`);
    const numero=document.createElement('strong');numero.textContent=s.ofertas;
    const texto=document.createElement('small');texto.textContent='ofertas';ofertas.append(numero,texto);
    const flecha=document.createElement('a');flecha.className='request-arrow';flecha.href=s.enlace;flecha.textContent='›';flecha.setAttribute('aria-label','Ver detalle de solicitud');
    card.append(principal,ofertas,flecha);solicitudes.append(card);
  });
}
searchForm.addEventListener('submit', e=>{e.preventDefault();renderCategorias(searchInput.value);});
searchInput.addEventListener('input',()=>renderCategorias(searchInput.value));
document.querySelector('#ver-servicios')?.addEventListener('click',e=>{e.preventDefault();searchInput.value='';renderCategorias();document.querySelector('#servicios').scrollIntoView({behavior:'smooth'});});
document.querySelector('#notificaciones')?.addEventListener('click',()=>{window.alert('Las notificaciones estarán disponibles en próximos hitos.');});
renderCategorias();
renderSolicitudes();

document.addEventListener("DOMContentLoaded", () => {

    const hero = document.querySelector(".dashboard-hero");

    if (!hero) return;

    window.addEventListener("scroll", () => {

        if (window.innerWidth < 600 ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            hero.style.backgroundPosition = "";
            return;
        }

        const scroll = Math.min(window.scrollY, 300);
        const posicion = 50 + scroll * 0.12;

        hero.style.backgroundPosition =
            `center ${posicion}%`;

    }, { passive: true });

});
