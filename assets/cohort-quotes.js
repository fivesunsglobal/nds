document.querySelectorAll('[data-cohort-quotes]').forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll('[data-slide]'));
  const position = carousel.querySelector('[data-position]');
  const rotation = carousel.querySelector('[data-rotation]');
  const spanish = document.documentElement.lang.startsWith('es');
  let current = 0;
  let timer;
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    position.textContent = (current + 1) + ' / ' + slides.length;
  }
  function rotate(on) {
    window.clearInterval(timer);
    timer = on ? window.setInterval(() => show(current + 1), 8000) : undefined;
    rotation.textContent = on ? 'Ⅱ' : '▶';
    rotation.setAttribute('aria-label', on ? (spanish ? 'Pausar rotación' : 'Pause rotation') : (spanish ? 'Reanudar rotación' : 'Resume rotation'));
  }
  carousel.querySelector('[data-prev]').addEventListener('click', () => { rotate(false); show(current - 1); });
  carousel.querySelector('[data-next]').addEventListener('click', () => { rotate(false); show(current + 1); });
  rotation.addEventListener('click', () => rotate(!timer));
  carousel.addEventListener('focusin', (event) => { if (event.target !== rotation) rotate(false); });
  show(0);
  rotate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
});
