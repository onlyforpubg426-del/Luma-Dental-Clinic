import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function choreograph(motionAllowed) {
  const mm = gsap.matchMedia();
  const director = document.querySelector(".directorWrap");
  const journey = document.querySelector(".journey");
  const buttons = [...journey.querySelectorAll(".tourNav button")];

  mm.add(motionAllowed, () => {
    // Sticky stages stay in document flow, including when focus skips past them.
    director.classList.add("staged");
    journey.classList.add("staged");
    const stage = director.querySelector("#about");
    const tour = journey.querySelector(".tour");
    const compact = matchMedia("(max-width: 980px)");
    const panels = [...journey.querySelectorAll("article")];
    function fit() {
      director.classList.add("staged");
      journey.classList.add("staged");
      // Let a tall biography continue in normal flow after the portrait hold.
      if (!compact.matches) director.classList.remove("flow");
      director.classList.toggle(
        "flow",
        compact.matches || stage.scrollHeight > innerHeight + 2,
      );
      const windowBox = tour.querySelector(".tourWindow");
      const fits =
        tour.scrollHeight <= tour.clientHeight + 2 &&
        panels.every(
          (panel) => panel.scrollHeight <= windowBox.clientHeight + 2,
        );
      journey.classList.toggle("staged", fits);
    }
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);
    gsap
      .timeline({
        scrollTrigger: {
          trigger: director,
          start: "top 62%",
          end: () =>
            "+=" + Math.round(innerHeight * (compact.matches ? 1.07 : 1.38)),
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      })
      .fromTo(
        stage.querySelector(".photo"),
        { clipPath: "inset(12% 17% round 50%)" },
        {
          clipPath: "inset(0% 0% round 5%)",
          duration: 1.45,
          ease: "power1.inOut",
        },
        0,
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
      )
      .from(
        stage.querySelectorAll(".credentials div"),
        { opacity: 0.42, y: 14, stagger: 0.13, duration: 0.45 },
        0.85,
      );

    const track = journey.querySelector(".tourTrack");
    const nav = journey.querySelector(".tourNav");
    let currentStep = -1;
    const selectStep = (progress) => {
      nav.style.setProperty("--progress", progress);
      const step = Math.round(progress * 2);
      if (step === currentStep) return;
      currentStep = step;
      buttons.forEach((button, i) =>
        button.setAttribute(
          "aria-current",
          i === step ? "step" : "false",
        ),
      );
    };
    selectStep(0);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: journey,
        start: "top top",
        end: () => "+=" + Math.max(1, journey.offsetHeight - tour.offsetHeight),
        scrub: 0.32,
        invalidateOnRefresh: true,
        onUpdate: ({ progress }) => selectStep(progress),
        onRefresh: ({ progress }) => selectStep(progress),
      },
    });
    tl.to(
      track,
      {
        xPercent: () => (journey.classList.contains("staged") ? -100 : 0),
        duration: 0.56,
        ease: "power2.inOut",
      },
      0.22,
    )
      .to(
        track,
        {
          xPercent: () => (journey.classList.contains("staged") ? -200 : 0),
          duration: 0.56,
          ease: "power2.inOut",
        },
        1.22,
      )
      .to({}, { duration: 0.22 }, 1.78);
    journey.querySelectorAll(".tourImage img").forEach((img, i) => {
      tl.fromTo(
        img,
        { scale: 1.12 },
        { scale: 1, ease: "none", duration: 0.76 },
        Math.max(0, i - 0.4),
      );
    });
    const controls = new AbortController();
    buttons.forEach((btn, i) =>
      btn.addEventListener(
        "click",
        () => {
          const { start, end } = tl.scrollTrigger;
          window.scrollTo({
            top: start + (end - start) * [0.04, 0.5, 0.96][i],
            behavior: "smooth",
          });
        },
        { signal: controls.signal },
      ),
    );
    return () => {
      controls.abort();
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
    cancelAnimationFrame(request);
    request = requestAnimationFrame(() => ScrollTrigger.refresh());
  });
  observer.observe(document.querySelector("main"));
  // An incoming deep link can resolve before the two stages have height.
  if (
    [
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
    cancelAnimationFrame(request);
    mm.revert();
  };
}
