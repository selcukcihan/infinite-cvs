(() => {
  const button = document.querySelector('.doodle-toggle');
  if (!button) return;

  button.addEventListener('click', () => {
    const hidden = document.body.classList.toggle('formal-mode');
    button.setAttribute('aria-pressed', String(hidden));
    const label = button.querySelector('.toggle-label');
    if (label) label.textContent = hidden ? 'Show doodles' : 'Hide doodles';
  });
})();
