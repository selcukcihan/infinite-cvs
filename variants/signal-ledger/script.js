(() => {
  document.documentElement.classList.add("js");

  const controls = document.querySelector("[data-filter-controls]");
  if (!controls) return;

  const buttons = [...controls.querySelectorAll("[data-filter]")];
  const entries = [...document.querySelectorAll("[data-entry]")];
  const status = controls.querySelector("[data-filter-status]");

  const selectFilter = (selected) => {
    const filter = selected.dataset.filter.toLocaleLowerCase();
    let visible = 0;

    buttons.forEach((button) => {
      const active = button === selected;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    entries.forEach((entry) => {
      const technologies = entry.dataset.tech.split("||").map((item) => item.trim());
      const matches = filter === "all" || technologies.includes(filter);
      entry.hidden = !matches;
      if (matches) visible += 1;
    });

    status.textContent = `${visible} ${visible === 1 ? "entry" : "entries"} in view`;
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => selectFilter(button));
  });

  if (buttons[0]) selectFilter(buttons[0]);
})();
