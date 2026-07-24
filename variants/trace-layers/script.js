(() => {
  const toggles = document.querySelectorAll('[data-layer]');
  const flatten = document.querySelector('[data-flatten]');

  toggles.forEach((button) => {
    button.addEventListener('click', () => {
      const enabled = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(enabled));
      button.classList.toggle('is-on', enabled);
      document.querySelectorAll(`[data-trace="${button.dataset.layer}"]`).forEach((layer) => {
        layer.classList.toggle('is-hidden', !enabled);
      });
    });
  });

  flatten?.addEventListener('click', () => {
    const enabled = flatten.getAttribute('aria-pressed') !== 'true';
    flatten.setAttribute('aria-pressed', String(enabled));
    flatten.textContent = enabled ? 'Restore layered view' : 'Flatten for quick scan';
    document.body.classList.toggle('is-flat', enabled);
  });
})();
