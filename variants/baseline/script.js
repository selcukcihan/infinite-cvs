const sections = document.querySelectorAll("main > section");
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("enhanced");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add("seen");
  }, { threshold: 0.08 });
  for (const section of sections) observer.observe(section);
}
