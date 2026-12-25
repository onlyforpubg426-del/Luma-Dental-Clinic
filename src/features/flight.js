// The canvas stays in the hero. Align its projected crown with the first
// illustration in document coordinates so the return trip follows the same arc.
export function flight(hero, surface, signal) {
  const art = surface.parentElement;
  const scene = art.parentElement;
  const services = document.querySelector("#treatments");
  const heading = services.querySelector(".servicesHeading");
  const tabs = services.querySelector(".finderTabs");
  const header = document.querySelector("header");
  const clamp = (n) => Math.min(1, Math.max(0, n));
  function ease(n) {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  }
  let dx,
    dy,
    ratio,
    travel,
    bend,
    mobile,
    implant,
    progress = -1;
  function measure() {
    const panel = services.querySelector(".serviceGrid:not([hidden])");
    const slot = panel.querySelector(".artSlot");
    const from = scene.getBoundingClientRect(),
      to = slot.getBoundingClientRect();
    const center = from.left + from.width / 2;
    implant = panel.id === "featured" || panel.id === "care-2";
    dx = to.left + to.width / 2 - center;
    dy =
      to.top + to.height * (implant ? 0.34 : 0.5) - from.top - from.height / 2;
    ratio = (to.width * (implant ? 0.75 : 1)) / art.offsetWidth;
    travel = Math.max(1, hero.offsetHeight - header.offsetHeight - 12);
    mobile = innerWidth <= 760 || innerWidth <= innerHeight;
    bend = mobile ? innerWidth * 0.06 : innerWidth * 0.045;
    progress = -1;
    update();
  }
  function update(elapsed = Infinity) {
    const paused = hero.dataset.paused === "true";
    const goal = paused ? 0 : clamp(scrollY / travel);
    // Ease discrete wheel steps without leaving the tooth behind a fast swipe.
    const lag = Math.max(-0.085, Math.min(0.085, progress - goal));
    const p =
      Math.abs(lag) < 0.0003 ? goal : goal + lag * Math.exp(-elapsed / 78);
    if (progress === p) return;
    progress = p;
    services.classList.toggle("choreographed", !paused);
    const peak = Math.sin(Math.PI * ease(p));
    const glide = ease((p - 0.32) / 0.57);
    const settle = mobile ? ease((p - 0.4) / 0.47) : ease((p - 0.21) / 0.68);
    const align = ease((p - 0.62) / 0.26);
    const size = 1 + 0.18 * peak * (1 - settle) + (ratio - 1) * settle;
    const x = dx * glide + bend * peak * peak;
    const y =
      dy * (p + (1 - p) * ease((p - 0.22) / 0.66)) -
      (mobile ? travel * 0.18 * peak * (1 - ease((p - 0.45) / 0.26)) : 0);
    art.style.translate = x + "px " + y + "px";
    art.style.scale = size + " " + size * (1 - (implant ? 0.19 : 0) * align);
    art.style.rotate = -11 * align + "deg";
    art.style.opacity = 1 - ease((p - 0.845) / 0.095);
    hero.style.setProperty("--ambient", 1 - ease((p - 0.18) / 0.58));
    hero.style.setProperty("--fade", 1 - ease(p / 0.32));
    hero.classList.toggle("inFlight", p > 0.12);
    services.style.setProperty(
      "--title-in",
      ease((p - (mobile ? 0.52 : 0.35)) / 0.24),
    );
    services.style.setProperty("--tabs-in", ease((p - (mobile ? 0.62 : 0.5)) / 0.2));
    services.style.setProperty("--stage", ease((p - 0.58) / 0.22));
    services.style.setProperty("--merge", ease((p - 0.82) / 0.11));
    services.style.setProperty(
      "--reveal",
      (implant ? 54 * (1 - ease((p - 0.88) / 0.115)) : 0) + "%",
    );
    services.style.setProperty(
      "--glint",
      0.6 * Math.sin(Math.PI * ease((p - 0.78) / 0.22)),
    );
    services.classList.toggle("landed", p >= 0.78);
    services.classList.toggle("approaching", p < (mobile ? 0.68 : 0.55));
  }
  const visible = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        e.target.classList.toggle("onStage", e.isIntersecting);
    },
    { threshold: 0.06 },
  );
  const resize = new ResizeObserver(measure);
  for (const el of [
    hero,
    scene,
    heading,
    tabs,
    ...services.querySelectorAll(".artSlot"),
  ])
    resize.observe(el);
  services
    .querySelectorAll(".serviceTile")
    .forEach((tile) => visible.observe(tile));
  const paused = new MutationObserver(() => {
    progress = -1;
    update();
  });
  paused.observe(hero, { attributes: true, attributeFilter: ["data-paused"] });
  services.classList.add("choreographed");
  measure();
  signal.addEventListener("abort", () => {
    resize.disconnect();
    visible.disconnect();
    paused.disconnect();
    for (const key of ["translate", "scale", "rotate", "opacity"])
      art.style.removeProperty(key);
    for (const key of [
      "title-in",
      "tabs-in",
      "stage",
      "merge",
      "reveal",
      "glint",
    ])
      services.style.removeProperty("--" + key);
    services
      .querySelectorAll(".onStage")
      .forEach((tile) => tile.classList.remove("onStage"));
    services.classList.remove("choreographed", "landed", "approaching");
    hero.style.removeProperty("--ambient");
    hero.style.removeProperty("--fade");
    hero.classList.remove("inFlight");
  });
  return (elapsed) => {
    update(elapsed);
    const turn = ease(progress / 0.865);
    return { turn, peak: Math.sin(Math.PI * turn) };
  };
}
