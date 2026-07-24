(() => {
  const controls = document.querySelectorAll('[data-lens]');
  const status = document.querySelector('.lens__status');
  if (!controls.length) return;

  const messages = {
    roots: 'Showing technical foundations.',
    growth: 'Showing branching growth.',
    pruning: 'Showing simplified forms.'
  };

  controls.forEach((button) => {
    button.addEventListener('click', () => {
      const lens = button.dataset.lens;
      document.body.dataset.lens = lens;
      controls.forEach((control) => {
        control.setAttribute('aria-pressed', String(control === button));
      });
      if (status) status.textContent = messages[lens];
    });
  });
})();
