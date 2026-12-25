export function homeSections({ listen, observe }) {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const reveal = observe(
    IntersectionObserver,
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          reveal.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -5% 0px" },
  );
  $$("[data-in], .serviceGrid, .readingList, .visitFields, .feedback").forEach(
    (el) => reveal.observe(el),
  );
  const reviews = $(".reviewWalls");
  if (reviews) {
    observe(IntersectionObserver, ([entry]) => {
      reviews.classList.toggle("offscreen", !entry.isIntersecting);
    }).observe(reviews);
  }
  document.body.classList.add("ready");

  $$(".pill").forEach((button) => {
    listen(button, "pointerenter", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--x", event.clientX - rect.left + "px");
    });
  });

  // The browser closes the previous named panel when opening the next one.
  // Animate both heights together so the following sections stay in place.
  if (Element.prototype.animate) {
    $$(".faq details").forEach((panel) => {
      listen(panel.querySelector("summary"), "click", (event) => {
        if (motion.matches) return;
        event.preventDefault();
        const changing = [...panel.parentElement.querySelectorAll("details")];
        const heights = changing.map(el => el.getBoundingClientRect().height);
        changing.forEach(el => el.getAnimations().forEach(a => a.cancel()));
        panel.open = !panel.open;
        const ends = changing.map(el => el.getBoundingClientRect().height);
        changing.forEach((el, i) => {
          if (heights[i] === ends[i]) return;
          el.animate(
            [{ height: heights[i] + "px" }, { height: ends[i] + "px" }],
            { duration: 390, easing: "cubic-bezier(.24,.72,.2,1)" },
          );
        });
      });
    });
  }
}
