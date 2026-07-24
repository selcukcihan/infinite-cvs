document.documentElement.classList.add('js');

const links = [...document.querySelectorAll('[data-level-link]')];
const studies = [...document.querySelectorAll('[data-case-study]')];
const readout = document.querySelector('.level-readout');
let activeIndex = 0;

function selectLevel(index, moveFocus = false) {
  if (!links.length) return;
  activeIndex = (index + links.length) % links.length;

  links.forEach((link, linkIndex) => {
    const active = linkIndex === activeIndex;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });

  const activeLink = links[activeIndex];
  if (readout) readout.textContent = activeLink.getAttribute('aria-label');
  activeLink.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

  if (moveFocus) {
    const study = studies[activeIndex];
    study.scrollIntoView({ behavior: 'smooth', block: 'start' });
    study.focus({ preventScroll: true });
  }
}

links.forEach((link, index) => {
  link.addEventListener('click', () => selectLevel(index));
});

document.querySelectorAll('[data-direction]').forEach((button) => {
  button.addEventListener('click', () => {
    const step = button.dataset.direction === 'next' ? 1 : -1;
    selectLevel(activeIndex + step, true);
  });
});

selectLevel(0);
