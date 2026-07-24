(() => {
  const buttons = document.querySelectorAll('[data-view]');
  const setView = (view) => {
    document.body.classList.toggle('compact', view === 'summary');
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.view));
  });

  if (!('IntersectionObserver' in window)) return;

  const links = [...document.querySelectorAll('.index a[href^="#"]')];
  const targets = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;

    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-15% 0px -65% 0px', threshold: [0, 0.25, 0.5] });

  targets.forEach((target) => observer.observe(target));
})();
