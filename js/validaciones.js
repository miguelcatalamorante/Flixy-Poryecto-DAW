// Validaciones reutilizables: input + blur, errores personalizados en el DOM.
window.FixlyValidacion = (() => {
  const reglas = {
    nombre: v => v.trim().length >= 3 ? '' : 'Introduce tu nombre completo (mínimo 3 caracteres).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Introduce un correo electrónico válido.',
    telefono: v => /^(\+34)?[6789]\d{8}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Introduce un teléfono español válido.',
    passwordLogin: v => v.length > 0 ? '' : 'Introduce tu contraseña.',
    passwordRegistro: v => v.length >= 8 && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(v) && /\d/.test(v) ? '' : 'Mínimo 8 caracteres, una letra y un número.',
    titulo: v => v.trim().length >= 5 ? '' : 'El título debe tener al menos 5 caracteres.',
    descripcion: v => v.trim().length >= 20 ? '' : 'Describe el trabajo con al menos 20 caracteres.',
    ubicacion: v => v.trim().length >= 3 ? '' : 'Introduce una ubicación válida.',
    presupuestoMin: v => v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? '' : 'Introduce un presupuesto mínimo válido.',
    presupuestoMax: (v, form) => v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) >= Number(form.querySelector('#presupuesto-min')?.value) && form.querySelector('#presupuesto-min')?.value !== '' ? '' : 'El máximo debe ser igual o mayor que el mínimo.',
    fecha: v => !v || v >= new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10) ? '' : 'La fecha no puede ser anterior a hoy.'
  };
  function mostrar(input, error) {
    const aviso = document.getElementById(input.id + '-error');
    if (!aviso) return;
    aviso.textContent = error;
    input.setAttribute('aria-invalid', error ? 'true' : 'false');
    if (error) input.setAttribute('aria-describedby', aviso.id);
    else input.removeAttribute('aria-describedby');
  }
  function iniciar(form, campos) {
    const vistos = new Set();
    function validar(campo, forzar=false) {
      const { input, regla } = campo;
      const error = reglas[regla](input.value, form);
      if (forzar || vistos.has(input.id) || input.value.length > 0) mostrar(input, error);
      return !error;
    }
    campos.forEach(campo => {
      campo.input.addEventListener('input', () => validar(campo));
      campo.input.addEventListener('blur', () => { vistos.add(campo.input.id); validar(campo,true); });
    });
    return () => {
      let primero = null;
      campos.forEach(campo => {
        vistos.add(campo.input.id);
        if (!validar(campo,true) && !primero) primero = campo.input;
      });
      primero?.focus();
      return !primero;
    };
  }
  return { iniciar, mostrar };
})();
