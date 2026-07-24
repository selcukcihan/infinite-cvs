(() => {
  const controls = document.querySelector('.thread-controls');
  if (!controls) return;

  const buttons = [...controls.querySelectorAll('[data-filter]')];
  const projects = [...document.querySelectorAll('.project')];
  const status = document.querySelector('.filter-status');

  const selectThread = (button) => {
    const filter = button.dataset.filter;
    let matches = 0;

    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    projects.forEach((project) => {
      const tags = [...project.querySelectorAll('[data-tech]')];
      const match = filter === 'all' || tags.some((tag) => tag.dataset.tech === filter);
      if (match) matches += 1;
      project.classList.toggle('is-muted', !match);
      project.classList.toggle('is-match', filter !== 'all' && match);
      tags.forEach((tag) => tag.classList.toggle('is-match', tag.dataset.tech === filter));
    });

    status.textContent = filter === 'all'
      ? 'Showing the complete weave.'
      : `${matches} experience ${matches === 1 ? 'entry' : 'entries'} connected to ${button.textContent}.`;
  };

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (button) selectThread(button);
  });
})();
