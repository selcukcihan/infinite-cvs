(() => {
  const controls = document.querySelector('[data-filter-controls]');
  const artifacts = [...document.querySelectorAll('[data-artifact]')];
  const empty = document.querySelector('[data-empty]');
  if (!controls || !artifacts.length) return;

  const materials = [...new Set(artifacts.flatMap((item) => item.dataset.tech.split('|').filter(Boolean)))].sort();
  const options = ['All', ...materials];
  controls.textContent = '';

  options.forEach((material, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = material;
    button.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    button.addEventListener('click', () => {
      controls.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');
      let visible = 0;
      artifacts.forEach((artifact) => {
        const show = material === 'All' || artifact.dataset.tech.split('|').includes(material);
        artifact.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    });
    controls.append(button);
  });
})();
