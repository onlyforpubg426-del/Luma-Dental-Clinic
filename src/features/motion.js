import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Short, reversible entrances share the same scroll range. Only decoration
// travels through an entire viewport, so controls settle before use.
function animateSections() {
  function enter(selector, children, distance = 36) {
    const root = document.querySelector(selector);
    if (!root) return;
    const targets = children ? root.querySelectorAll(children) : root;
    gsap.fromTo(targets, { y: distance, opacity: .25 }, {
      y: 0, opacity: 1, duration: 1, stagger: .12, ease: "power2.out",
      scrollTrigger: {
        trigger: root, start: "top 99%", end: "top 65%", scrub: .32,
      },
    });
  }
  enter("#specialists > .rise:first-child", ":scope > .eyeline, h2, p, .teamPicker");
  enter("#specialists .track", ".profileTile:nth-child(-n+2)", 48);
  enter("#patient-care .sectionRow", ":scope > *");
  enter("#patient-care .track", ".need:nth-child(-n+3)", 48);
  enter("#clinics", ".tourTop", 26);
  enter("#directions", ":scope > div:first-child, .sampleMap");
  enter("#smiles", ":scope > .rise, .casebar");
  enter("#smiles .showcase", ":scope > div:first-child", 30);
  enter(".reviewOverview", ":scope > div:first-child, .ratings button");
  enter(".reviewWalls", null, 45);
  enter("#planner", ":scope > .rise");
  enter("#planner .choices", ".planHead, .planGoals, .planMethod");
  enter("#planner .result", ".planStep, .price", 20);
  enter(".benefit", ":scope > div, button");
  enter("#faq", ":scope > div:first-child", 26);
  enter("#faq > div:last-child", "details", 28);
  enter("#articles", ":scope > .eyeline, h2");
  enter("#appointments", ".visitLead > *");
  enter(".visitFields", null, 42);
  enter(".footGrid", ":scope > *", 25);

  for (const layer of document.querySelectorAll(".current")) {
    const section = layer.closest("#about") ? layer.closest(".directorWrap") : layer.parentElement;
    gsap.fromTo(layer.querySelector("svg"), { xPercent:-6, yPercent:10 }, {
      xPercent:6, yPercent:-8, ease:"none",
      scrollTrigger:{trigger:section, start:"top bottom", end:"bottom top", scrub:.55},
    });
    gsap.fromTo(layer.querySelectorAll("i"), { y:55, scale:.8 }, {
      y:-66, scale:1.12, stagger:.15, ease:"none",
      scrollTrigger:{trigger:section, start:"top bottom", end:"bottom top", scrub:.5},
    });
  }
  for (const art of document.querySelectorAll(".readingList .guideArt, .benefit .glassArt")) {
    gsap.fromTo(art, { y:26, scale:.95 }, {
      y:0, scale:1, ease:"power1.out",
      scrollTrigger:{trigger:art.parentElement,start:"top 97%",end:"top 54%",scrub:.36},
    });
  }
  gsap.fromTo(".gumline img", { xPercent:95, yPercent:35, rotation:42 }, {
    xPercent:0, yPercent:0, rotation:9, ease:"power2.out",
    scrollTrigger:{trigger:".wordmark", start:"top 94%", end:"bottom 82%", scrub:.55},
  });
}

export function choreograph(motionAllowed) {
  const mm = gsap.matchMedia();
  const director = document.querySelector(".directorWrap");
  const journey = document.querySelector(".journey");
  const buttons = [...journey.querySelectorAll(".tourNav button")];

  mm.add(motionAllowed, () => {
    document.body.classList.add("sectionMotion");
    // Sticky stages stay in document flow, including when focus skips past them.
    director.classList.add("staged");
    journey.classList.add("staged");
    const stage = director.querySelector("#about");
    const tour = journey.querySelector(".tour");
    const compact = matchMedia("(max-width: 980px)");
    const panels = [...journey.querySelectorAll("article")];
    const track = journey.querySelector(".tourTrack");
    const travel = () => Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
    const hold = .08;
    // Measure the columns only: the decorative rings reach past the section.
    const contentHeight = (el) => {
      const { paddingTop, paddingBottom } = getComputedStyle(el);
      return parseFloat(paddingTop) + parseFloat(paddingBottom) +
        Math.max(el.querySelector(".portrait").offsetHeight, el.querySelector(".story").offsetHeight);
    };
    function fit() {
      director.classList.add("staged");
      journey.classList.add("staged");
      // Let a tall biography continue in normal flow after the portrait hold.
      if (!compact.matches) director.classList.remove("flow");
      director.classList.toggle(
        "flow",
        compact.matches || contentHeight(stage) > innerHeight + 2,
      );
      journey.style.height = "";
      const windowBox = tour.querySelector(".tourWindow");
      const fits =
        tour.scrollHeight <= tour.clientHeight + 2 &&
        panels.every(
          (panel) => panel.scrollHeight <= windowBox.clientHeight + 2,
        );
      journey.classList.toggle("staged", fits);
      // Scroll distance follows the width the cards have to travel.
      if (fits) journey.style.height = Math.round(innerHeight * .3 + tour.offsetHeight + travel() * 1.1) + "px";
    }
    fit();
    animateSections();
    ScrollTrigger.addEventListener("refreshInit", fit);
    gsap
      .timeline({
        scrollTrigger: {
          trigger: director,
          start: "top 85%",
          end: () =>
            "+=" + Math.round(innerHeight * (director.classList.contains("flow") ? .76 : 1.21)),
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      })
      .fromTo(
        stage.querySelector(".photo"),
        { clipPath: "inset(9% 14% round 48%)" },
        {
          clipPath: "inset(0% 0% round 8%)",
          duration: 1.45,
          ease: "power1.inOut",
        },
        0,
      )
      .from(
        stage.querySelector(".portraitBadge"),
        { y: 36, scale:.89, opacity:.1, duration:.54, ease:"power2.out" },
        .76,
      )
      .from(
        stage.querySelector(".photo img"),
        { scale: 1.18, duration: 1.6 },
        0,
      )
      .from(
        stage.querySelectorAll("h2 > *"),
        { y: 24, opacity: 0.6, stagger: 0.12, duration: 0.58 },
        0.12,
      );

    // While the portrait holds, a line draws across the qualifications and
    // lights them in turn, followed by the practical details.
    const line = stage.querySelector(".credentials");
    const facts = stage.querySelector(".careFacts");
    const pageTop = (el) => el.getBoundingClientRect().top + window.scrollY;
    const flowing = () => director.classList.contains("flow");
    const steps = gsap.timeline({
      scrollTrigger: {
        trigger: director,
        start: () => Math.round(flowing() ? pageTop(line) - innerHeight * .85 : pageTop(director) - innerHeight * .12),
        end: () => Math.round(flowing() ? pageTop(facts) + facts.offsetHeight - innerHeight * .6 : pageTop(director) + director.offsetHeight - innerHeight * 1.12),
        scrub: .3,
        invalidateOnRefresh: true,
      },
    });
    steps.fromTo(line, { "--draw": 0 }, { "--draw": 1, duration: 3, ease: "none" }, 0);
    line.querySelectorAll(":scope > div").forEach((item, i) => {
      steps.fromTo(item, { opacity: .25 }, { opacity: 1, duration: .5 }, i + .2);
    });
    facts.querySelectorAll(":scope > div").forEach((item, i) => {
      steps.fromTo(item, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .55 }, 3.2 + i * .65);
    });
    const nav = journey.querySelector(".tourNav");
    const counter=journey.querySelector(".tourIndex b");
    let currentStep = -1;
    const selectStep = (progress) => {
      const moved = gsap.utils.clamp(0, 1, progress * (1 + hold * 2) - hold);
      nav.style.setProperty("--progress", moved);
      const step = Math.round(moved * 2);
      if (step === currentStep) return;
      currentStep = step;
      counter.textContent="0"+(step+1);
      buttons.forEach((button, i) =>
        button.setAttribute("aria-current", i === step ? "step" : "false"),
      );
    };
    selectStep(0);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: journey,
        start: "top top",
        end: () => "+=" + Math.max(1, journey.offsetHeight - tour.offsetHeight),
        scrub: 0.42,
        invalidateOnRefresh: true,
        onUpdate: ({ progress }) => selectStep(progress),
        onRefresh: ({ progress }) => selectStep(progress),
      },
    });
    // The cards move evenly with the scroll, with a short rest at both ends.
    tl.to(track, { x: () => (journey.classList.contains("staged") ? -travel() : 0), duration: 1, ease: "none" }, hold)
      .to({}, { duration: hold }, 1 + hold);
    const goTo = (i) => {
      const { start, end } = tl.scrollTrigger;
      window.scrollTo({
        top: start + (end - start) * ((hold + i / 2) / (1 + hold * 2)),
        behavior: "smooth",
      });
    };
    const controls = new AbortController();
    buttons.forEach((btn, i) =>
      btn.addEventListener("click", () => goTo(i), { signal: controls.signal }),
    );
    // Keyboard focus brings an off-screen card into view.
    panels.forEach((panel, i) =>
      panel.addEventListener("focusin", (event) => {
        if (journey.classList.contains("staged") && i !== currentStep && event.target.matches(":focus-visible")) goTo(i);
      }, { signal: controls.signal }),
    );
    return () => {
      document.body.classList.remove("sectionMotion");
      controls.abort();
      counter.textContent="01";
      journey.style.height = "";
      nav.style.removeProperty("--progress");
      buttons.forEach((btn) => btn.removeAttribute("aria-current"));
      ScrollTrigger.removeEventListener("refreshInit", fit);
      director.classList.remove("staged", "flow");
      journey.classList.remove("staged");
    };
  });
  // Filter, accordion and font changes can move the start of a sequence.
  let request;
  const observer = new ResizeObserver(() => {
    clearTimeout(request);
    request = setTimeout(() => ScrollTrigger.refresh(), 85);
  });
  observer.observe(document.querySelector("main"));
  // An incoming deep link can resolve before the two stages have height.
  if (
    [
      "#clinics", "#directions", "#appointments", "#articles", "#treatments", "#patient-care", "#about",
      "#smiles",
      "#planner",
      "#faq",
      "#specialists",
      "#patient-voices",
      "#estimate",
    ].includes(location.hash) &&
    performance.getEntriesByType("navigation")[0]?.type !== "back_forward"
  ) {
    document
      .getElementById(location.hash.slice(1))
      ?.scrollIntoView({ behavior: "instant" });
  }
  return () => {
    observer.disconnect();
    clearTimeout(request);
    mm.revert();
  };
}
