(() => {
  const score = document.querySelector('[data-score]');
  if (!score) return;

  const range = score.querySelector('#playhead');
  const output = score.querySelector('#playhead-output');
  const movements = [...score.querySelectorAll('[data-movement]')];
  const annotation = score.querySelector('#score-annotation');
  const chapterButtons = [...score.querySelectorAll('[data-chapter]')];

  const setMovement = (index) => {
    const safeIndex = Math.max(0, Math.min(index, movements.length - 1));
    const movement = movements[safeIndex];
    range.value = safeIndex;
    output.textContent = `${safeIndex + 1} / ${movements.length}`;
    movements.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === safeIndex));
    chapterButtons.forEach((button, buttonIndex) => button.setAttribute('aria-pressed', String(buttonIndex === safeIndex)));

    annotation.querySelector('.annotation__number').textContent = `Movement ${String(safeIndex + 1).padStart(2, '0')}`;
    annotation.querySelector('h3').textContent = movement.dataset.company;
    annotation.querySelector('.annotation__meta').textContent = `${movement.dataset.title} · ${movement.dataset.dates}`;
    annotation.querySelector('.annotation__note').textContent = movement.dataset.note;
  };

  range.addEventListener('input', () => setMovement(Number(range.value)));
  chapterButtons.forEach((button) => button.addEventListener('click', () => setMovement(Number(button.dataset.chapter))));
  setMovement(0);
})();
