(() => {
  const root = document.documentElement;
  const controls = [...document.querySelectorAll('[data-view]')].filter((node) => node.tagName === 'BUTTON');
  const cases = [...document.querySelectorAll('[data-case]')];

  root.classList.add('js');

  function nearestCase() {
    const marker = window.innerHeight * 0.35;
    return cases.reduce((nearest, item) => {
      const distance = Math.abs(item.getBoundingClientRect().top - marker);
      return !nearest || distance < nearest.distance ? { item, distance } : nearest;
    }, null);
  }

  function setView(view) {
    const anchor = nearestCase();
    const oldTop = anchor ? anchor.item.getBoundingClientRect().top : 0;

    root.dataset.view = view;
    controls.forEach((control) => {
      control.setAttribute('aria-pressed', String(control.dataset.view === view));
    });

    if (anchor) {
      const newTop = anchor.item.getBoundingClientRect().top;
      window.scrollBy(0, newTop - oldTop);
    }
  }

  controls.forEach((control) => {
    control.addEventListener('click', () => setView(control.dataset.view));
  });
})();
