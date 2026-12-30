import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

function revealHero() {
  const hero = document.querySelector(".iceHero");
  const root = document.documentElement;
  if (!root.classList.contains("hero-pending")) return;
  root.classList.remove("hero-pending");
  if (
    window.scrollY ||
    hero.matches(":focus-within") ||
    hero.dataset.paused === "true"
  )
    return;

  // Fade the scene without moving the geometry measured by flight.js.
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  const lift = {
    y: 7,
    opacity: 0,
    duration: 0.6,
    clearProps: "transform,opacity",
  };
  intro
    .from(
      hero.querySelectorAll(".detailLine"),
      {
        yPercent: 14,
        stagger: 0.055,
        opacity: 0,
        duration: 0.6,
        clearProps: "transform,opacity",
      },
      0,
    )
    .from(
      hero.querySelector(".smileLine"),
      {
        yPercent: 14,
        opacity: 0,
        duration: 0.74,
        ease: "power2.out",
        clearProps: "transform,opacity",
      },
      0.16,
    )
    .from(
      hero.querySelectorAll(".specialty, .iceIntro > p"),
      {
        ...lift,
        stagger: 0.09,
      },
      0.24,
    )
    .from(
      hero.querySelector(".iceScene"),
      {
        opacity: 0,
        duration: 0.8,
        ease: "sine.out",
        clearProps: "opacity",
      },
      0,
    )
    .from(
      hero.querySelector(".smileSpark"),
      {
        opacity: 0,
        duration: 0.45,
        clearProps: "opacity",
      },
      0.48,
    )
    .from(
      hero.querySelector(".smileStroke"),
      {
        scaleX: 0,
        duration: 0.62,
        ease: "power2.inOut",
        clearProps: "transform",
      },
      0.52,
    )
    .from(hero.querySelector(".heroActions"), lift, 0.34)
    .from(
      hero.querySelectorAll(".highlights button"),
      {
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        clearProps: "opacity",
      },
      0.44,
    )
    .from(hero.querySelector(".teamPreview"), lift, 0.38)
    .from(hero.querySelector(".heroExplore"), lift, 0.54)
    .from(
      hero.querySelectorAll(".heroFacts a"),
      { ...lift, stagger: 0.07 },
      0.42,
    )
    .from(
      hero.querySelectorAll(".heroFacts strong"),
      {
        textContent: 0,
        snap: { textContent: 1 },
        duration: 1,
        stagger: 0.07,
        ease: "power2.out",
      },
      0.42,
    );

  const finish = () => intro.progress(1);
  // Never tab into a still-transparent link or wait for a reveal after scrolling.
  const events = new AbortController();
  const once = { signal: events.signal, once: true };
  hero.addEventListener("focusin", finish, once);
  hero.addEventListener("pointerdown", finish, once);
  window.addEventListener("scroll", finish, once);
  const cleanup = () => events.abort();
  intro.eventCallback("onComplete", cleanup);
  return cleanup;
}

// Observe individual rows so a tall mobile section never plays below the fold.
// The finder title, portrait and clinic track already follow scroll progress.
function revealSections() {
  const main = document.querySelector("main");
  const active = new Map();
  const delays = new Map();
  const groups = [
    ["section[id] h2:not(#care-title), .benefit h3", 0],
    [".track > a, .tourWindow, .showcase, .readingList > a", 50],
  ];

  function play(el, delay) {
    const animation = el.animate(
      [
        { opacity: 0, translate: "0 9px" },
        { opacity: 1, translate: "0 0" },
      ],
      {
        duration: 490,
        delay,
        easing: "cubic-bezier(.22,.74,.24,1)",
        fill: "backwards",
      },
    );
    active.set(el, animation);
    animation.onfinish = () => active.delete(el);
  }

  // React Bits-style word reveal. Restore the original markup and kerning at rest.
  function revealWords(el, delay) {
    const split = SplitText.create(el, {
      type: "words",
      wordsClass: "headlinePiece",
      tag: "span",
    });
    const tween = gsap.from(split.words, {
      yPercent: 13,
      opacity: 0,
      delay: delay / 1000,
      stagger: Math.min(0.05, 0.22 / split.words.length),
      duration: 0.65,
      ease: "power3.out",
      onComplete: restore,
    });
    function restore() {
      active.delete(el);
      split.revert();
    }
    active.set(el, {
      finish: () => tween.progress(1),
      cancel() {
        tween.kill();
        restore();
      },
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const siblings = new Map();
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        // Leave restored positions and direct links immediately readable.
        if (
          boundingClientRect.top < innerHeight * 0.35 ||
          target.matches(":focus-within")
        )
          continue;
        const parent = target.parentElement;
        const index = siblings.get(parent) || 0;
        siblings.set(parent, index + 1);
        const delay = delays.get(target) + Math.min(index, 3) * 65;
        if (target.matches("h2, h3") && innerWidth > 650) revealWords(target, delay);
        else play(target, delay);
      }
    },
    { rootMargin: "0px 0px 12px" },
  );

  for (const [selector, delay] of groups) {
    for (const el of main.querySelectorAll(selector)) {
      delays.set(el, delay);
      observer.observe(el);
    }
  }
  function showFocused({ target }) {
    for (const [el, animation] of active) {
      if (el.contains(target) || target.contains(el)) animation.finish();
    }
  }
  main.addEventListener("focusin", showFocused);
  return () => {
    observer.disconnect();
    main.removeEventListener("focusin", showFocused);
    for (const animation of active.values()) animation.cancel();
  };
}

// The portrait settles before the profile pins.
function portrait(director) {
  const photo = director.querySelector(".photo");
  gsap
    .timeline({
      scrollTrigger: {
        trigger: director,
        start: "top 90%",
        end: "top 6%",
        scrub: 0.35,
      },
      defaults: { ease: "power1.out", duration: 1 },
    })
    .fromTo(
      photo,
      { clipPath: "inset(2% 3% round 6%)" },
      { clipPath: "inset(0% 0% round 0%)" },
      0,
    )
    .fromTo(photo.querySelector("img"), { scale: 1.035 }, { scale: 1 }, 0);
}

function directorProfile(director) {
  const credentials = director.querySelector(".credentials");
  const details = director.querySelector(".directorDetails");
  const flowing = () => director.classList.contains("flow");
  // Stacked profiles reveal the rows as they enter the viewport.
  const rowStart = () => credentials.getBoundingClientRect().top + scrollY;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: director,
        start: () => (flowing() ? rowStart() - innerHeight * 0.9 : "top top"),
        end: () =>
          flowing() ? rowStart() - innerHeight * 0.23 : "bottom bottom",
        // The longer scroll range sets the pace. Keep text in sync on jumps.
        scrub: true,
      },
      defaults: { ease: "none" },
    })
    .fromTo(credentials, { "--draw": 0 }, { "--draw": 1, duration: 0.64 }, 0)
    .fromTo(
      credentials.children,
      { opacity: 0.52 },
      { opacity: 1, duration: 0.09, stagger: 0.16 },
      0.015,
    )
    .fromTo(
      details.children,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.13, stagger: 0.065, ease: "power1.out" },
      0.64,
    )
    .to({}, { duration: 0.09 });
}

export function choreograph(motionAllowed, tracker) {
  const mm = gsap.matchMedia();
  const director = document.querySelector(".directorWrap");
  const stage = director.querySelector("#about");
  const portraitBox = stage.querySelector(".portrait");
  const story = stage.querySelector(".story");
  const { journey, buttons, panels } = tracker;
  const tour = journey.querySelector(".tour");
  const track = tour.querySelector(".tourTrack");
  const windowBox = tour.querySelector(".tourWindow");
  const compact = matchMedia("(max-width: 980px)");
  const short = matchMedia("(max-height: 600px)");
  let showClinic;

  mm.add(motionAllowed, () => {
    const cleanupIntro = revealHero();
    const cleanupReveals = revealSections();
    document.body.classList.add("sectionMotion");
    director.classList.add("staged");
    let staged, currentStep;
    function fit() {
      // Measure the full-height layouts before falling back to normal flow.
      director.classList.toggle("flow", compact.matches);
      if (!compact.matches) {
        // Decorative rings can extend beyond the grid without clipping content.
        const style = getComputedStyle(stage);
        const available =
          stage.clientHeight -
          parseFloat(style.paddingTop) -
          parseFloat(style.paddingBottom);
        if (Math.max(portraitBox.offsetHeight, story.offsetHeight) > available)
          director.classList.add("flow");
      }
      journey.classList.toggle("staged", !short.matches);
      staged =
        !short.matches &&
        tour.scrollHeight <= tour.clientHeight + 2 &&
        panels.every(
          (panel) => panel.scrollHeight <= windowBox.clientHeight + 2,
        );
      journey.classList.toggle("staged", staged);
      currentStep = undefined;
    }
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);
    portrait(director);
    directorProfile(director);

    function selectStep(progress) {
      const step = staged ? tracker.update(progress) : -1;
      if (step === currentStep) return;
      currentStep = step;
      panels.forEach((panel, i) => {
        const inactive = staged && i !== step;
        // Never strand keyboard focus on an outgoing, now clipped action.
        if (inactive && panel.contains(document.activeElement))
          buttons[step].focus({ preventScroll: true });
        panel.inert = inactive;
      });
    }

    // The first and last cards align to opposite gutters. Measure the whole
    // rail so the visible slice of the adjacent card can vary by breakpoint.
    // Keep a short landing at either end, with continuous motion in between.
    const landing = 0.04;
    const position = (value) =>
      gsap.utils.clamp(0, 1, (value - landing) / (1 - 2 * landing));
    const travel = () =>
      staged ? track.scrollWidth - windowBox.clientWidth : 0;
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: journey,
        start: "top top",
        end: () =>
          "+=" +
          (staged ? Math.max(1, journey.offsetHeight - tour.offsetHeight) : 1),
        scrub: true,
        invalidateOnRefresh: true,
        onRefresh: ({ progress }) => selectStep(position(progress)),
      },
    });
    timeline
      .fromTo(
        track,
        { x: 0 },
        {
          x: () => -travel(),
          duration: 1 - 2 * landing,
          ease: "none",
        },
        landing,
      )
      .to({}, { duration: landing });
    timeline.eventCallback("onUpdate", () =>
      selectStep(position(timeline.progress())),
    );
    selectStep(position(timeline.progress()));

    showClinic = (panel, behavior = "instant") => {
      const index = panels.indexOf(panel);
      if (index < 0 || !staged) return;
      const { start, end } = timeline.scrollTrigger;
      window.scrollTo({
        top:
          start +
          (end - start) *
            (landing + ((1 - 2 * landing) * index) / (panels.length - 1)),
        behavior,
      });
      if (behavior === "instant") buttons[index].focus({ preventScroll: true });
    };

    return () => {
      cleanupIntro?.();
      cleanupReveals();
      showClinic = undefined;
      document.body.classList.remove("sectionMotion");
      panels.forEach((panel) => {
        panel.inert = false;
      });
      ScrollTrigger.removeEventListener("refreshInit", fit);
      director.classList.remove("staged", "flow");
      journey.classList.remove("staged");
    };
  });
  // Refresh only when these stages move. A change to the map or FAQ farther
  // down the page must not interrupt an in-progress native scroll.
  let request;
  let previous;
  const observer = new ResizeObserver(() => {
    const layout = [
      director.offsetTop,
      director.offsetHeight,
      journey.offsetTop,
      journey.offsetHeight,
    ].join("/");
    if (layout === previous) return;
    previous = layout;
    cancelAnimationFrame(request);
    request = requestAnimationFrame(() => ScrollTrigger.refresh());
  });
  observer.observe(document.querySelector("main"));
  return {
    showClinic: (panel, behavior) => showClinic?.(panel, behavior),
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(request);
      mm.revert();
    },
  };
}
