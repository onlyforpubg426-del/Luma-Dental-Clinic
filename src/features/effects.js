import { lifecycle } from "./lifecycle";
import { homeSections } from "./hero";
export function mountEffects(home) {
  const scope = lifecycle();
  const { listen, observe, cleanup } = scope;
  const $ = (q) => document.querySelector(q),
    all = (q) => Array.from(document.querySelectorAll(q));
  if (home) {
    homeSections(scope);
    const motionAllowed = matchMedia("(prefers-reduced-motion:no-preference)");
    let live = true,
      requested = false;
    cleanup.push(() => {
      live = false;
    });
    function loadMotion() {
      if (!motionAllowed.matches || requested) return;
      requested = true;
      import("./motion").then(
        ({ choreograph }) => {
          if (live) cleanup.push(choreograph(motionAllowed.media));
        },
        () => {
          requested = false;
        },
      );
    }
    listen(motionAllowed, "change", loadMotion);
    loadMotion();
  }
  const line = $(".readingLine");
  const up = $(".backTop");
  const planner = $(".planner");
  if (planner) {
    observe(IntersectionObserver, ([entry]) => {
      up.classList.toggle("overPlanner", entry.isIntersecting);
    }).observe(planner);
  }
  const visits = $(".visitPreview");
  if (visits) observe(IntersectionObserver, ([entry]) => {
    up.classList.toggle("overVisits",entry.isIntersecting);
  }).observe(visits);
  let range;
  function measure() {
    range = document.documentElement.scrollHeight - innerHeight;
    progress();
  }
  function progress() {
    line.style.transform = "scaleX(" + (range ? scrollY / range : 0) + ")";
    const hide = scrollY < innerHeight;
    if (up.hidden !== hide) up.hidden = hide;
  }
  listen(window, "scroll", progress, { passive: true });
  observe(ResizeObserver, measure).observe(document.body);
  listen(window, "resize", measure);
  measure();
  const mobile = matchMedia("(max-width:650px)");
  function footerGroups() {
    all(".footerGroup").forEach((group) => {
      group.open = !mobile.matches;
      group.querySelector("summary").tabIndex = mobile.matches ? 0 : -1;
    });
  }
  listen(mobile, "change", footerGroups);
  footerGroups();
  const observer = observe(IntersectionObserver, (entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.add("shown");
        observer.unobserve(target);
      }
    }),
  );
  all(".rise,.grid>a,.step,.category,.planner,.compare").forEach((x) => {
    x.classList.add("rise");
    observer.observe(x);
  });
  /* Native scrolling, with the buttons and range indicator following touch or keys. */
  all("[data-carousel]").forEach((section) => {
    const track = section.querySelector(".track");
    const buttons = [...section.querySelectorAll("[data-move]")];
    const portraits = [...section.querySelectorAll("[data-show-dentist]")];
    const out = section.querySelector("output");
    const num = (i) => String(i).padStart(2, "0");
    const n = track.children.length;
    const stride = () =>
      track.children[1].offsetLeft - track.children[0].offsetLeft;
    function update() {
      const step = stride();
      if (!step) return;
      const atEnd =
        track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
      const count = Math.max(1, Math.round(track.clientWidth / step));
      const first = atEnd
        ? n - count
        : Math.max(0, Math.round(track.scrollLeft / step));
      const low = first + 1,
        high = first + count;
      const s =
        (low === high ? num(low) : num(low) + "–" + num(high)) + " / " + num(n);
      if (s !== out.textContent) out.textContent = s;
      portraits.forEach((portrait, i) => {
        const visible = String(i >= first && i < high);
        if (portrait.getAttribute("aria-pressed") !== visible)
          portrait.setAttribute("aria-pressed", visible);
      });
      const atStart = track.scrollLeft < 2;
      if (buttons[0].disabled !== atStart) buttons[0].disabled = atStart;
      if (buttons[1].disabled !== atEnd) buttons[1].disabled = atEnd;
    }
    function move(direction) {
      const grouped=section.classList.contains("patients") && track.clientWidth > stride()*2.5;
      track.scrollBy({
        left: stride() * direction*(grouped?3:1),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
    buttons.forEach((b) => listen(b, "click", () => move(+b.dataset.move)));
    portraits.forEach((portrait, i) =>
      listen(portrait, "click", () => {
        track.scrollTo({
          left: stride() * i,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }),
    );
    listen(track, "keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(e.key === "ArrowLeft" ? -1 : 1);
      }
    });
    listen(track, "scroll", update, { passive: true });
    // A brief pause between cards leaves time to read. Any manual navigation takes over.
    const control = section.querySelector(".rotation");
    if (control) {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      const compact = matchMedia("(max-width: 1040px)");
      let timer,
        visible = false,
        hovered = false,
        paused = false;
      cleanup.push(() => clearTimeout(timer));
      function schedule() {
        clearTimeout(timer);
        control.hidden = reduced.matches || !compact.matches;
        control.classList.toggle("paused", paused);
        control.setAttribute(
          "aria-label",
          paused ? "Resume automatic scrolling" : "Pause automatic scrolling",
        );
        out.setAttribute(
          "aria-live",
          paused || control.hidden ? "polite" : "off",
        );
        if (control.hidden || paused || !visible || hovered || document.hidden)
          return;
        timer = setTimeout(() => {
          if (buttons[1].disabled)
            track.scrollTo({ left: 0, behavior: "smooth" });
          else move(1);
          schedule();
        }, 6500);
      }
      function stop() {
        paused = true;
        schedule();
      }
      listen(control, "click", () => {
        paused = !paused;
        schedule();
      });
      buttons.forEach((b) => listen(b, "click", stop));
      listen(track, "focusin", stop);
      listen(track, "pointerdown", stop, { passive: true });
      listen(
        track,
        "wheel",
        (e) => {
          if (e.deltaX) stop();
        },
        { passive: true },
      );
      listen(track, "pointerenter", (e) => {
        if (e.pointerType === "mouse") {
          hovered = true;
          schedule();
        }
      });
      listen(track, "pointerleave", (e) => {
        if (e.pointerType === "mouse") {
          hovered = false;
          schedule();
        }
      });
      listen(document, "visibilitychange", schedule);
      listen(compact, "change", schedule);
      listen(reduced, "change", schedule);
      observe(
        IntersectionObserver,
        ([entry]) => {
          visible = entry.intersectionRatio >= 0.38;
          schedule();
        },
        { threshold: [0, 0.38] },
      ).observe(track);
      schedule();
    }
    observe(ResizeObserver, update).observe(track);
    update();
  });

  document.documentElement.dataset.hydrated = "true";
  return scope.dispose;
}

