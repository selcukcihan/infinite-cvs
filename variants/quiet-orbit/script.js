(() => {
  const panels = [...document.querySelectorAll('[data-orbit-panel]')];
  const links = [...document.querySelectorAll('[data-orbit-link]')];
  const orbit = document.querySelector('.orbit-visual');

  if (!panels.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const active = entry.target.dataset.orbitPanel;
      links.forEach((link) => {
        const current = link.dataset.orbitLink === active;
        link.classList.toggle('is-active', current);
        if (current) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      if (orbit && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        orbit.dataset.active = active;
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });

  panels.forEach((panel) => observer.observe(panel));
})();
