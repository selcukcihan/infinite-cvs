(() => {
  const markers = document.querySelectorAll('.survey-marker');
  const status = document.querySelector('.terrain-status');
  if (!markers.length || !status) return;

  const normalize = (value) => value.trim().toLocaleLowerCase();

  function inspect(marker) {
    const target = document.querySelector(marker.getAttribute('href'));
    if (!target) return;

    const company = target.querySelector('.company')?.textContent.trim() || '';
    const dates = target.querySelector('.role-dates')?.textContent.trim() || '';
    const activeTech = new Set(
      [...target.querySelectorAll('.tech-pill')].map((item) => normalize(item.textContent))
    );

    document.querySelectorAll('.tech-pill').forEach((item) => {
      item.classList.toggle('is-related', activeTech.has(normalize(item.textContent)));
    });
    document.querySelectorAll('.skill-item').forEach((item) => {
      item.classList.toggle('is-related', activeTech.has(normalize(item.querySelector('span').textContent)));
    });
    document.querySelectorAll('.role').forEach((role) => {
      const overlaps = [...role.querySelectorAll('.tech-pill')]
        .some((item) => activeTech.has(normalize(item.textContent)));
      role.classList.toggle('is-connected', overlaps && role !== target);
    });
    status.textContent = `${company} · ${dates} · ${activeTech.size} mapped technologies`;
  }

  function clearInspection() {
    document.querySelectorAll('.is-related').forEach((item) => item.classList.remove('is-related'));
    status.textContent = 'Select a survey marker';
  }

  markers.forEach((marker) => {
    marker.addEventListener('mouseenter', () => inspect(marker));
    marker.addEventListener('focus', () => inspect(marker));
    marker.addEventListener('mouseleave', clearInspection);
    marker.addEventListener('blur', clearInspection);
  });
})();
