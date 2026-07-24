(() => {
  const controls = document.querySelectorAll('[data-view]');
  const productions = document.querySelector('.productions');
  if (!controls.length || !productions) return;

  productions.classList.add('js-ready', 'mode-stage');

  controls.forEach((control) => {
    control.addEventListener('click', () => {
      const view = control.dataset.view;
      productions.classList.remove('mode-stage', 'mode-backstage');
      productions.classList.add(`mode-${view}`);
      controls.forEach((item) => {
        item.setAttribute('aria-pressed', String(item === control));
      });
    });
  });
})();
