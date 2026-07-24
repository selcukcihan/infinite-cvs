document.documentElement.classList.add('js');

const toggle = document.querySelector('.mise-toggle');
const section = document.querySelector('.experience-section');

if (toggle && section) {
  toggle.addEventListener('click', () => {
    const isActive = toggle.getAttribute('aria-pressed') === 'true';
    toggle.setAttribute('aria-pressed', String(!isActive));
    section.classList.toggle('mise-active', !isActive);
    toggle.querySelector('.toggle-text').textContent = isActive
      ? 'Mise en place'
      : 'Narrative view';
  });
}
