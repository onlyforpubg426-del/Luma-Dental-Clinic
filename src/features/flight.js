// The canvas stays in the hero. Align its projected crown with the first
// illustration in document coordinates so the return trip follows the same arc.
export function flight(hero, surface, signal) {
  const art = surface.parentElement;
  const scene = art.parentElement;
  const services = document.querySelector("#treatments");
  const heading = services.querySelector(".servicesHeading");
  const tabs = services.querySelector(".finderTabs");
  const header = document.querySelector("header");
  const compact = matchMedia("(max-width: 850px)");
  const clamp = (n) => Math.min(1, Math.max(0, n));
  function ease(n) {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  }
  let dx,
    dy,
    ratio,
    travel,
    start,
    bend,
    mobile,
    implant,
    progress = -1,
    lead = 0,
    lastGoal = -1;
  function measure() {
    const panel = services.querySelector(".serviceGrid:not([hidden])");
    const stage = services.querySelector(".modelAnchor");
    const slot = stage?.offsetWidth ? stage : panel.querySelector(".artSlot");
    const from = scene.getBoundingClientRect(),
      to = slot.getBoundingClientRect();
    const center = from.left + from.width / 2;
    implant = slot === stage || panel.id === "featured" || panel.id === "care-2";
    dx = to.left + to.width / 2 - center;
    // Measure the resting slot, even if a tab change has pinned the model.
    const top = slot === stage
      ? stage.closest(".treatmentSequence").getBoundingClientRect().top + stage.offsetTop
      : to.top;
    dy = top + to.height * (implant ? 0.34 : 0.5) - from.top - from.height / 2;
    ratio = (to.width * (implant ? 0.75 : 1)) / art.offsetWidth;
    travel = Math.max(1, hero.offsetHeight - header.offsetHeight - 12);
    // On short screens let the whole model and the practice links scroll
    // into view before flight begins. Keep the landing at the same document Y.
    start = innerWidth < 600
      ? Math.min(travel * .48, Math.max(0, hero.offsetHeight - innerHeight))
      : 0;
    mobile = innerWidth <= 760 || innerWidth <= innerHeight;
    bend = mobile ? innerWidth * 0.025 : innerWidth * 0.036;
    if (compact.matches) hero.style.removeProperty("--spread");
    progress = -1;
    update();
  }
  function update(elapsed = Infinity) {
    const paused = hero.dataset.paused === "true";
    const narrow = compact.matches;
    const goal = paused ? 0 : clamp((scrollY - start) / (travel - start));
    // Track touch scroll directly, including reversals. Desktop wheel steps
    // still benefit from easing into and out of the new position.
    let p = goal;
    if (!narrow && progress >= 0 && !paused && Number.isFinite(elapsed) &&
        Math.max(Math.abs(progress - goal), Math.abs(lead - goal)) > 0.00015) {
      const gap = Math.abs(progress - goal);
      const dt = elapsed / (125 / (1 + 8 * gap * gap));
      const decay = Math.exp(-dt);
      p = goal + (progress - goal + (lead - goal) * dt) * decay;
      lead = goal + (lead - goal) * decay;
    } else {
      lead = goal;
    }
    if (progress === p && lastGoal === goal) return;
    lastGoal = goal;
    progress = p;
    services.classList.toggle("choreographed", !paused);
    const peak = Math.sin(Math.PI * ease(p));
    const glide = ease((p - 0.08) / 0.84);
    const settle = mobile ? ease((p - 0.22) / 0.7) : ease((p - 0.09) / 0.83);
    const align = ease((p - 0.52) / 0.38);
    const size = 1 + 0.09 * peak * (1 - settle) + (ratio - 1) * settle;
    const x = dx * glide + bend * peak * peak;
    // Cancel the native scroll offset while gliding, then lock to the real slot.
    const follow = (travel - start) * (goal - p) * (1 - ease((p - 0.56) / 0.34));
    const y =
      follow + dy * (p + (1 - p) * ease((p - 0.12) / 0.78)) -
      (mobile ? travel * 0.12 * peak * (1 - ease((p - 0.45) / 0.26)) : 0);
    art.style.translate = x + "px " + y + "px";
    art.style.scale = size + " " + size * (1 - (implant ? 0.19 : 0) * align);
    art.style.rotate = -11 * align + "deg";
    art.style.opacity = 1 - ease((p - 0.81) / 0.135);
    hero.style.setProperty("--ambient", 1 - ease((p - 0.18) / 0.58));
    hero.style.setProperty("--fade", 1 - ease(p / 0.32));
    // Finish with the type at rest so returning to the hero doesn't pop.
    if (!narrow) hero.style.setProperty("--spread", ease(p / 0.72) * (1 - ease((p - 0.66) / 0.26)));
    hero.classList.toggle("inFlight", p > 0.12);
    services.style.setProperty(
      "--title-in",
      narrow ? ease((p - 0.52) / 0.24) : ease((p - (mobile ? 0.41 : 0.26)) / 0.42),
    );
    // In a single column, let the tooth pass before revealing the filters.
    services.style.setProperty(
      "--tabs-in",
      narrow ? ease((p - 0.74) / 0.19) : ease((p - (mobile ? 0.51 : 0.39)) / 0.39),
    );
    services.style.setProperty("--stage", ease((p - 0.53) / 0.29));
    services.style.setProperty("--merge", ease((p - 0.79) / 0.145));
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
  const resize = new ResizeObserver(measure);
  for (const el of [
    hero,
    scene,
    heading,
    tabs,
    services.querySelector(".modelAnchor"),
    ...services.querySelectorAll(".artSlot"),
  ])
    resize.observe(el);
  const paused = new MutationObserver(() => {
    progress = -1;
    update();
  });
  paused.observe(hero, { attributes: true, attributeFilter: ["data-paused"] });
  services.classList.add("choreographed");
  measure();
  signal.addEventListener("abort", () => {
    resize.disconnect();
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
    services.classList.remove("choreographed", "landed", "approaching");
    hero.style.removeProperty("--ambient");
    hero.style.removeProperty("--fade");
    hero.style.removeProperty("--spread");
    hero.classList.remove("inFlight");
  });
  return (elapsed) => {
    update(elapsed);
    const turn = ease(progress / 0.96);
    return { turn, peak: Math.sin(Math.PI * turn) };
  };
}
