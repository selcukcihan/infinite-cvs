document.documentElement.classList.add('js');

const motionButton = document.querySelector('.motion-toggle');
const sequences = document.querySelectorAll('.title-sequence');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setMotionDisabled(disabled) {
  document.documentElement.classList.toggle('no-motion', disabled);
  if (motionButton) {
    motionButton.setAttribute('aria-pressed', String(disabled));
    motionButton.textContent = disabled ? 'Motion: off' : 'Motion: on';
  }
}

setMotionDisabled(reducedMotion.matches);

if (motionButton) {
  motionButton.addEventListener('click', () => {
    setMotionDisabled(!document.documentElement.classList.contains('no-motion'));
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-frame');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  sequences.forEach((sequence) => observer.observe(sequence));
} else {
  sequences.forEach((sequence) => sequence.classList.add('in-frame'));
}
