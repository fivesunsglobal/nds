(() => {
 const es = document.documentElement.lang === 'es';
 for (const form of document.querySelectorAll('[data-nds-notify]')) {
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', async event => {
   event.preventDefault();
   if (button.disabled || !form.reportValidity()) return;
   button.disabled = true;
   status.classList.remove('error');
   status.textContent = es ? 'Enviando…' : 'Submitting…';
   try {
    const result = await fetch(form.action, {method:'POST', body:new FormData(form), headers:{Accept:'application/json'}});
    if (!result.ok) throw new Error('Signup not accepted');
    status.textContent = es ? 'Gracias. Ya estás en la lista.' : 'Thanks. You’re on the list.';
    form.reset();
   } catch {
    status.classList.add('error');
    status.textContent = es ? 'No se pudo registrar tu correo. Vuelve a intentarlo.' : 'We couldn’t save your signup. Please try again.';
   } finally { button.disabled = false; }
  });
 }
})();
