(() => {
  const deck = document.querySelector('.experience-deck');
  const controls = document.querySelector('.sort-controls');
  const status = document.querySelector('.sort-status');

  if (!deck || !controls || !status) return;

  const cards = [...deck.querySelectorAll('.project-card')];
  const labels = {
    sequence: 'Filed in source sequence.',
    scope: 'Filed by scope density.',
    stack: 'Filed by technology breadth.',
    alpha: 'Filed alphabetically by organization.'
  };

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-sort]');
    if (!button) return;

    const mode = button.dataset.sort;
    const sorted = [...cards].sort((a, b) => {
      if (mode === 'alpha') return a.dataset.alpha.localeCompare(b.dataset.alpha);
      if (mode === 'sequence') return Number(a.dataset.sequence) - Number(b.dataset.sequence);
      return Number(b.dataset[mode]) - Number(a.dataset[mode]) || Number(a.dataset.sequence) - Number(b.dataset.sequence);
    });

    sorted.forEach((card) => deck.append(card));
    controls.querySelectorAll('button').forEach((control) => {
      const active = control === button;
      control.classList.toggle('is-active', active);
      control.setAttribute('aria-pressed', String(active));
    });
    status.textContent = labels[mode];
  });
})();
