export function heroEffects({ listen, observe, cleanup }) {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = $(".hero"),
    video = $("video"),
    player = $(".player");
  let pausedByUser = motion.matches || Boolean(navigator.connection?.saveData);
  video.muted = true;
  video.defaultMuted = true;
  video.playbackRate = 1;

  function playback() {
    if (
      pausedByUser ||
      document.hidden ||
      hero.getBoundingClientRect().bottom <= 0
    ) {
      video.pause();
    } else {
      video.play().catch(showState);
    }
  }
  function showState() {
    hero.classList.toggle("resting", video.paused);
    player.classList.toggle("stopped", video.paused);
    player.setAttribute(
      "aria-label",
      video.paused ? "Play background video" : "Pause background video",
    );
  }
  listen(video, "play", showState);
  listen(video, "pause", showState);
  cleanup.push(() => video.pause());
  listen(video, "error", () => {
    player.hidden = true;
  });
  listen(video, "timeupdate", () => {
    if (video.duration)
      $(".progress").style.strokeDashoffset =
        100 - (video.currentTime / video.duration) * 100;
  });
  listen(player, "click", () => {
    pausedByUser = !video.paused;
    playback();
  });
  function motionSetting() {
    pausedByUser = motion.matches;
    playback();
    showState();
  }
  listen(motion, "change", motionSetting);
  listen(document, "visibilitychange", playback);
  observe(IntersectionObserver, playback).observe(hero);
  showState();

  // Project the points from the original video into the visible cover crop.
  const spots = [...$$(".spot")];
  function placeSpots() {
    const { width, height } = video.getBoundingClientRect();
    const [x, y] = getComputedStyle(video)
      .objectPosition.split(" ")
      .map((v) => parseFloat(v) / 100);
    const scale = Math.max(width / 1280, height / 720);
    const filmWidth = 1280 * scale,
      filmHeight = 720 * scale;
    const portraitCrop = matchMedia(
      "(max-width:620px), (max-aspect-ratio: 4/5)",
    ).matches;
    const points = portraitCrop
      ? [
          [0.554, 0.54],
          [0.54, 0.69],
        ]
      : [
          [0.597, 0.32],
          [0.707, 0.708],
        ];
    const popupSpace = 8.5 * parseFloat(getComputedStyle(hero).fontSize);
    spots.forEach((spot, i) => {
      const [u, v] = points[i];
      const left = Math.max(
        25,
        Math.min(width - 30, (width - filmWidth) * x + u * filmWidth),
      );
      const top = Math.min(
        height * (portraitCrop ? 0.75 : 0.76),
        (height - filmHeight) * y + v * filmHeight,
      );
      spot.style.left = left + "px";
      spot.style.top = Math.max(124, top) + "px";
      spot.classList.toggle("right", width - left < popupSpace);
      spot.classList.toggle("left", left < popupSpace);
    });
  }
  placeSpots();
  observe(ResizeObserver, placeSpots).observe(hero);
  listen(window, "resize", placeSpots);
  function showSpot(target) {
    spots.forEach((spot) => {
      spot.classList.toggle("open", spot === target);
      spot
        .querySelector("button")
        .setAttribute("aria-expanded", String(spot === target));
    });
  }
  spots.forEach((spot) => {
    const trigger = spot.querySelector("button");
    let previewing = false;
    listen(trigger, "click", () => {
      showSpot(!previewing && spot.classList.contains("open") ? null : spot);
      previewing = false;
    });
    listen(spot, "pointerenter", (e) => {
      if (e.pointerType === "mouse") {
        previewing = true;
        showSpot(spot);
      }
    });
    listen(spot, "pointerleave", (e) => {
      if (e.pointerType === "mouse" && !spot.querySelector("a:focus"))
        showSpot(null);
    });
    listen(spot, "focusout", (e) => {
      if (!spot.contains(e.relatedTarget)) showSpot(null);
    });
    listen(spot, "keydown", (e) => {
      if (e.key === "Escape") {
        showSpot(null);
        trigger.focus();
      }
    });
  });
  listen(document, "click", (e) => {
    if (!e.target.closest(".spot button")) showSpot(null);
  });
}

export function homeSections({ listen, observe, frame }) {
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
  $$("[data-in]").forEach((el) => reveal.observe(el));
  document.body.classList.add("ready");

  // The same six categories are accessible from the film, links and keyboard.
  const chapters = [...$$(".finderPanel")];
  const careTabs = [...$$('.finderTabs [role="tab"]')];
  function displayCare(index) {
    careTabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
      chapters[i].hidden = i !== index;
    });
  }
  function chooseCare(index) {
    displayCare(index);
    history.replaceState(null, "", "#" + chapters[index].id);
    const target = $(".finderBody");
    if (
      target.getBoundingClientRect().top < 68 ||
      chapters[index].getBoundingClientRect().top > innerHeight - 95
    )
      target.scrollIntoView({ block: "start" });
  }
  careTabs.forEach((tab, i) => {
    listen(tab, "click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      chooseCare(i);
    });
    listen(tab, "keydown", (e) => {
      const count = careTabs.length;
      const targets = {
        ArrowLeft: i - 1,
        ArrowRight: i + 1,
        ArrowUp: i - 1,
        ArrowDown: i + 1,
        Home: 0,
        End: count - 1,
        " ": i,
      };
      if (!(e.key in targets)) return;
      e.preventDefault();
      const next = (targets[e.key] + count) % count;
      careTabs[next].focus({ preventScroll: true });
      chooseCare(next);
    });
  });
  function followCareLink() {
    const index = chapters.findIndex(
      (chapter) => "#" + chapter.id === location.hash,
    );
    if (index < 0) return;
    displayCare(index);
    frame(() => $(".finderBody").scrollIntoView({ block: "start" }));
  }
  $$(".spot a").forEach((a) =>
    listen(a, "click", (e) => {
      if (a.hash === location.hash) {
        e.preventDefault();
        followCareLink();
      }
    }),
  );
  listen(window, "hashchange", followCareLink);
  if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
    const index = chapters.findIndex(
      (chapter) => "#" + chapter.id === location.hash,
    );
    if (index >= 0) displayCare(index);
  } else followCareLink();

  $$(".pill").forEach((button) => {
    listen(button, "pointerenter", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--x", event.clientX - rect.left + "px");
    });
  });

  // Preserve native summary semantics and animate only the changing panel.
  if (Element.prototype.animate) {
    $$(".faq details").forEach((panel) => {
      listen(panel.querySelector("summary"), "click", (event) => {
        if (motion.matches) return;
        event.preventDefault();
        const height = panel.getBoundingClientRect().height;
        panel.getAnimations().forEach((a) => a.cancel());
        panel.open = !panel.open;
        panel.animate(
          [
            { height: height + "px" },
            { height: panel.getBoundingClientRect().height + "px" },
          ],
          { duration: 330, easing: "cubic-bezier(.24,.72,.2,1)" },
        );
      });
    });
  }
}
