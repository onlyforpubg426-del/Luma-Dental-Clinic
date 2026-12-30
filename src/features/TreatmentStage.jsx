import { useEffect, useRef, useState } from "react";
import TreatmentArt from "../components/TreatmentArt";
import { reducedMotion, timing } from "./motionPolicy";
import { care } from "../data/catalog";

const sequence = [6, 11, 4, 5];
const clamp = (n) => Math.max(0, Math.min(1, n));

export default function TreatmentStage({ selected, group }) {
  const frame = useRef(null);
  const controller = useRef(null);
  const [example, setExample] = useState(6);
  const id = selected ?? example;

  useEffect(() => {
    const root = frame.current;
    const canvas = root.querySelector("canvas");
    const hero = document.querySelector(".iceHero");
    const reduce = reducedMotion();
    const compact = matchMedia("(max-width: 850px)");
    const events = new AbortController();
    const { signal } = events;
    let visible = false,
      model,
      loading = false,
      pending,
      startX,
      rotation = 0;
    let choice = null,
      category = 0,
      previous = 6;
    const paused = () =>
      reduce.matches ||
      hero.dataset.paused === "true" ||
      navigator.connection?.saveData;
    let progress = null,
      previousFrame = 0;
    function draw(now) {
      const scrollOnly = !dirty;
      dirty = false;
      pending = 0;
      if (!visible) return;
      const box = root.parentElement.getBoundingClientRect();
      const still = paused();
      const prior = progress;
      const target = still
        ? 0
        : clamp(
            (innerHeight * (compact.matches ? 0.42 : 0.58) - box.top) /
              Math.max(1, box.height - root.offsetHeight * 0.6),
          );
      // Ease only the scroll sequence. Selection and manual rotation stay direct.
      const elapsed = Math.min(64, now - previousFrame);
      previousFrame = now;
      if (
        still ||
        compact.matches ||
        category ||
        choice !== null ||
        progress === null ||
        Math.abs(target - progress) < 0.001
      ) {
        progress = target;
      } else {
        const lag = Math.max(-0.16, Math.min(0.16, progress - target));
        progress = target + lag * Math.exp(-elapsed / 305);
        schedule();
      }
      // Ignore scroll ticks that leave the preview unchanged. The first
      // frame, a resize, selection or rotation always repaints.
      if (scrollOnly && prior === progress && model) return;
      const index =
        progress < 0.35 ? 0 : progress < 0.62 ? 1 : progress < 0.84 ? 2 : 3;
      const next =
        choice ??
        (category
          ? care.findIndex((item) => item.g === category - 1)
          : sequence[index]);
      if (previous !== next) {
        setExample(next);
        previous = next;
      }
      root.style.setProperty("--beam", clamp((progress - 0.53) / 0.18));
      root.classList.toggle(
        "sweeping",
        !category && choice === null && progress > 0.53 && progress < 0.71,
      );
      if (!still && !loading) {
        loading = true;
        import("./glassModels")
          .then(({ createModels }) => {
            if (signal.aborted || paused()) {
              loading = false;
              return;
            }
            model = createModels(canvas);
            schedule();
          })
          .catch(() => root.classList.remove("rendered"));
      }
      if (!model || still || model.lost()) {
        root.classList.remove("rendered");
        return;
      }
      model.show(
        next,
        choice === null && !category ? progress : null,
        rotation,
      );
      root.classList.add("rendered");
    }
    let dirty = true;
    function schedule(event) {
      if (event?.type !== "scroll") dirty = true;
      if (!pending && visible) pending = requestAnimationFrame(draw);
    }
    function rotate(step) {
      rotation = step === 0 ? 0 : rotation + step;
      schedule();
    }
    controller.current = {
      rotate,
      select(value, tab) {
        if (!paused() && (choice !== value || category !== tab)) {
          canvas.getAnimations().forEach((animation) => animation.cancel());
          canvas.animate(
            [
              { opacity: 0.45, transform: "scale(.91) rotate(-4deg)" },
              { opacity: 1, transform: "none" },
            ],
            timing.selection,
          );
        }
        choice = value;
        category = tab;
        rotation = 0;
        schedule();
      },
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) progress = null;
        schedule();
      },
      { rootMargin: "0px 0px 280px" },
    );
    observer.observe(root);
    const resize = new ResizeObserver(schedule);
    resize.observe(root.parentElement);
    resize.observe(canvas);
    function syncMotion() {
      // The unpinned preview can be offscreen when the preference changes.
      if (paused()) root.classList.remove("rendered");
      schedule();
    }
    const pause = new MutationObserver(syncMotion);
    pause.observe(hero, { attributes: true, attributeFilter: ["data-paused"] });
    reduce.addEventListener("change", syncMotion, { signal });
    window.addEventListener("scroll", schedule, { passive: true, signal });
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        startX = e.clientX;
        canvas.setPointerCapture(e.pointerId);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (!canvas.hasPointerCapture(e.pointerId) || !e.isPrimary) return;
        const dx = e.clientX - startX;
        if (dx) rotate((dx * 5) / canvas.clientWidth);
        startX = e.clientX;
      },
      { signal },
    );
    canvas.addEventListener(
      "webglcontextlost",
      () => root.classList.remove("rendered"),
      { signal },
    );
    canvas.addEventListener("webglcontextrestored", schedule, { signal });
    return () => {
      events.abort();
      resize.disconnect();
      observer.disconnect();
      pause.disconnect();
      cancelAnimationFrame(pending);
      model?.dispose();
      controller.current = null;
    };
  }, []);
  useEffect(() => {
    controller.current.select(selected, group);
  }, [selected, group]);

  return (
    <div className="modelStage" ref={frame}>
      <div className="modelAnchor" aria-hidden="true">
        <TreatmentArt id={id} />
        <canvas />
      </div>
      <div className="modelCaption">
        <span key={id}>{care[id].name}</span>
        <button
          type="button"
          aria-label="Rotate treatment model"
          title="Drag sideways or use the arrow keys"
          onClick={() => controller.current.rotate(Math.PI / 6)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: -1, ArrowRight: 1, Home: 0 }[e.key];
            if (step === undefined) return;
            e.preventDefault();
            controller.current.rotate((step * Math.PI) / 8);
          }}
        >
          ↻
        </button>
      </div>
    </div>
  );
}
