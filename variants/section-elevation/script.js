(() => {
  const cutaway = document.querySelector('.cutaway');
  const controls = document.querySelectorAll('.layer-button');

  if (!cutaway || !controls.length) return;

  controls.forEach((button) => {
    button.addEventListener('click', () => {
      const layer = button.dataset.layer;
      cutaway.dataset.activeLayer = layer;

      controls.forEach((control) => {
        const active = control === button;
        control.classList.toggle('is-active', active);
        control.setAttribute('aria-pressed', String(active));
      });
    });
  });
})();
