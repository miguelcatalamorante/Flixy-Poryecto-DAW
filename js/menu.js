// Menú hamburguesa accesible en las páginas interiores.
document.querySelectorAll('.dashboard-nav').forEach(nav => {
  const lista = nav.querySelector('.nav-links');
  if (!lista) return;
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'nav-toggle';
  boton.setAttribute('aria-expanded','false');
  boton.setAttribute('aria-label','Abrir menú de navegación');
  const id = 'fixly-nav-links';
  lista.id = id;
  boton.setAttribute('aria-controls',id);
  boton.innerHTML = '<span aria-hidden="true">☰</span>';
  nav.insertBefore(boton, lista);
  const cerrar = () => {
    lista.classList.remove('nav-open');
    boton.setAttribute('aria-expanded','false');
    boton.setAttribute('aria-label','Abrir menú de navegación');
    boton.firstElementChild.textContent = '☰';
  };
  boton.addEventListener('click', () => {
    const abierto = !lista.classList.contains('nav-open');
    lista.classList.toggle('nav-open', abierto);
    boton.setAttribute('aria-expanded',String(abierto));
    boton.setAttribute('aria-label',abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    boton.firstElementChild.textContent = abierto ? '✕' : '☰';
  });
  lista.addEventListener('click', e => { if(e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') cerrar(); });
  document.addEventListener('click', e => { if(!nav.contains(e.target)) cerrar(); });
});
