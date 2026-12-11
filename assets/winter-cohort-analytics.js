(() => {
  'use strict';
  document.addEventListener('nds:analytics-ready', () => {
    const rates = document.querySelector('.winter-rates');
    if (rates && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.intersectionRatio >= 0.5)) return;
        window.ndsTrack('cohort_tuition_view');
        observer.disconnect();
      }, { threshold: 0.5 });
      observer.observe(rates);
    }

    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && /\/democracy-ai-accelerator-apply-jan27(?:-es)?\.html$/.test(url.pathname)) {
        window.ndsTrack('cohort_apply_click', {
          link_location: link.closest('.winter-price-card') ? 'tuition' : 'other'
        });
      }
    });
  }, { once: true });
})();
