(() => {
  const preview = document.querySelector('#json-response code');
  const sections = [...document.querySelectorAll('.observed-section')];
  const navLinks = [...document.querySelectorAll('.index a[href^="#"]')];
  if (!preview || !sections.length) return;

  const escapeHtml = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

  const quoted = (value) => `<span class="json-string">&quot;${escapeHtml(value)}&quot;</span>`;
  const key = (value) => `<span class="json-key">&quot;${value}&quot;</span>`;

  const render = (section) => {
    const kind = section.dataset.kind;
    const heading = section.querySelector('h1, h2, h3')?.textContent.trim() || kind;
    let details = [];
    let route = `/${section.id}`;

    if (kind === 'experience') {
      details = [...section.querySelectorAll('.tech-list li')].map((item) => item.textContent.trim());
      const company = section.querySelector('.company')?.textContent.replace('↗', '').trim() || '';
      const dates = section.querySelector('.dates')?.textContent.trim() || '';
      const outcomes = [...section.querySelectorAll('.outcome')].map((item) => item.textContent.trim());
      preview.innerHTML = `{
  ${key('endpoint')}: ${quoted(route)},
  ${key('role')}: ${quoted(heading)},
  ${key('organization')}: ${quoted(company)},
  ${key('dates')}: ${quoted(dates)},
  ${key('stack')}: [
    ${details.map(quoted).join(',\n    ')}
  ],
  ${key('outcomes')}: [
    ${outcomes.map(quoted).join(',\n    ')}
  ],
  ${key('validated')}: <span class="json-bool">true</span>
}`;
    } else {
      preview.innerHTML = `{
  ${key('endpoint')}: ${quoted(route)},
  ${key('resource')}: ${quoted(heading)},
  ${key('status')}: <span class="json-bool">true</span>
}`;
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('href').slice(1);
      link.classList.toggle('active', target === section.id || (kind === 'experience' && target === 'experience'));
    });
  };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) render(visible.target);
  }, { rootMargin: '-15% 0px -60% 0px', threshold: [0, 0.2, 0.5] });

  sections.forEach((section) => observer.observe(section));
  navLinks.forEach((link) => link.addEventListener('click', () => {
    const section = document.querySelector(link.getAttribute('href'));
    if (section?.classList.contains('observed-section')) render(section);
  }));
})();
