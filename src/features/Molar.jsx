import { LightRibbon, PearlField } from "../components/ui/LightRibbon";
import { flight } from "./flight";
import { reducedMotion } from "./motionPolicy";
import { useEffect, useRef, useState } from "react";
import { care, profiles } from "../data/catalog";
import { clinics } from "./Clinics";

function Waves() {
  return (
    <div className="waves" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="silk" x2="0.12" y2="1">
            <stop stopColor="#fff" stopOpacity=".9" />
            <stop offset=".24" stopColor="#e6fbff" stopOpacity=".14" />
            <stop offset=".5" stopColor="#75caff" stopOpacity=".2" />
            <stop offset="1" stopColor="#f1faff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="foam" x2=".06" y2=".96">
            <stop stopColor="#fff" stopOpacity=".82" />
            <stop offset=".58" stopColor="#fff" stopOpacity=".14" />
            <stop offset="1" stopColor="#fff" stopOpacity=".75" />
          </linearGradient>
        </defs>
        <g fill="url(#silk)" stroke="none">
          <path d="M-80 740 C415 350 764 1150 1310 570 Q1560 280 1750 303 V990 H-80Z" />
          <path d="M-80 600 C460 1000 654 452 1110 758 Q1390 935 1730 396 V990 H-80Z" />
        </g>
        <g stroke="white" strokeWidth="1">
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              opacity={0.14 + i * 0.014}
              d={`M-80 ${550 + i * 10} C522 ${1040 - i * 19} 768 ${480 + i * 25} 1300 ${700 - i * 5} Q1530 ${770 - i * 21} 1750 ${415 - i * 4}`}
            />
          ))}
        </g>
        <path
          d="M-80 690 C525 980 684 576 1140 802 C1400 923 1500 795 1750 660 V990 H-80Z"
          fill="url(#foam)"
          stroke="#fff9"
        />
      </svg>
    </div>
  );
}

const facts = [
  [profiles.filter(Boolean).length, "Dentists", "/team/"],
  [clinics.length, "Clinics", "#clinics"],
  [care.length, "Treatments", "#treatments"],
];

function HeroVisit() {
  return (
    <div className="heroVisit">
      <a className="teamPreview" href="#about">
        <img src="/assets/profile-3.webp" width="96" height="96" alt="" />
        <span>
          <span className="directorLabel">Clinical director</span>
          <strong>
            Dr. Hiba Rauf{" "}
            <svg aria-hidden="true">
              <use href="#up-right" />
            </svg>
          </strong>
          <span className="heroDegree">BDS, MDS</span>
        </span>
      </a>
      <div className="heroActions">
        <button data-book="" className="pill primary">
          <svg aria-hidden="true">
            <use href="#calendar" />
          </svg>
          Book a visit
          <svg className="visitArrow" aria-hidden="true">
            <use href="#up-right" />
          </svg>
        </button>
        <a href="#treatments" className="pill explore">
          Explore treatments
          <svg aria-hidden="true">
            <use href="#down" />
          </svg>
        </a>
      </div>
      <div className="heroFacts">
        {facts.map(([count, label, href]) => (
          <a key={label} href={href} aria-label={count + " " + label}>
            <strong aria-hidden="true">{count}</strong> {label}
          </a>
        ))}
      </div>
    </div>
  );
}

function Highlights() {
  return (
    <div
      className="highlights"
      role="group"
      aria-label="Explore featured treatments"
    >
      {[3, 10, 6].map((id) => (
        <button key={id} data-explore={id} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {id === 3 && (
              <path d="M10 4q1 7 8 9-7 1-8 9-1-8-8-9 7-2 8-9ZM18 2v6m-3-3h6m-2 12v4m-2-2h4" />
            )}
            {id === 10 && (
              <path d="M2 12h20M5 8H3v8h2m14-8h2v8h-2M9 7h6v10H9zM7 10h2m6 0h2M7 14h2m6 0h2" />
            )}
            {id === 6 && (
              <path d="M5 7q-1-6 4-5 3 1 6 0 5-1 4 5l-1 3H6ZM8 11l2 9 2 2 2-2 2-9m-9 4 10-2m-9 5 8-2" />
            )}
          </svg>
          {care[id].name}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M12 5v14" />
          </svg>
        </button>
      ))}
    </div>
  );
}

function LightField() {
  return (
    <div className="lightField" aria-hidden="true">
      <div className="iceOrbit" />
      {[
        [6, 45, 5],
        [14, 54, 2],
        [32, 9, 3],
        [83, 16, 8],
        [80, 79, 5],
        [88, 75, 2],
        [18, 83, 1.6],
        [69, 8, 1.8],
        [1, 40, 1.6],
        [92, 34, 2],
      ].map(([x, y, size], i) => (
        <i
          key={i}
          style={{
            left: x + "%",
            top: y + "%",
            width: size + "%",
            animationDelay: -i * 1.37 + "s",
          }}
        />
      ))}
    </div>
  );
}

export default function Molar() {
  const group = useRef(),
    art = useRef(),
    canvas = useRef();
  const [paused, pause] = useState(false);
  const [Dots, setDots] = useState(null);
  useEffect(() => {
    // Keep the decorative animation library off the hydration path.
    import("../components/ui/hero-dots")
      .then(({ HeroDots }) => setDots(() => HeroDots))
      .catch(() => {
        /* The hero is usable without the dot overlay. */
      });
  }, []);
  const controls = useRef();
  useEffect(() => {
    const hero = group.current,
      photo = art.current,
      surface = canvas.current;
    const lights = hero.querySelectorAll(".ribbonLights");
    const field = hero.querySelector(".pearlField");
    const reduced = reducedMotion();
    let dispose;
    function sync() {
      dispose?.();
      if (reduced.matches || navigator.connection?.saveData) return;
      // Don't download the mesh and renderer for a poster-only device.
      if (!surface.getContext("webgl2", { alpha: true, antialias: true }))
        return;
      const controller = new AbortController(),
        { signal } = controller;
      let model,
        observer,
        frame,
        inside = false;
      function clear() {
        controller.abort();
        observer?.disconnect();
        cancelAnimationFrame(frame);
        model?.dispose();
        field.style.removeProperty("translate");
        for (const light of lights) light.removeAttribute("transform");
        controls.current = null;
        hero.classList.remove("turning");
        surface.parentElement.classList.remove("rendered");
        dispose = null;
      }
      dispose = clear;
      async function load() {
        try {
          const [lib, mesh] = await Promise.all([
            import("./iceModel"),
            fetch("/assets/molar.bin", { signal }).then((r) => r.arrayBuffer()),
            photo.decode(),
          ]);
          if (signal.aborted) return;
          model = lib.setup(surface, photo, mesh);
          let yaw = 0,
            target = 0,
            pitch = 0,
            pointer = 0,
            tilt = 0,
            drag,
            turn = 0,
            peak = 0;
          const path = flight(hero, surface, signal);
          const compact = matchMedia("(max-width: 850px)");
          let time = 0,
            last = 0,
            stopped = hero.dataset.paused === "true";
          function draw(now) {
            frame = 0;
            if (!inside || document.hidden) return;
            const elapsed = Math.min(64, now - last);
            // Let the compositor follow every scroll frame. On phones the
            // glass shading can update at a lower cadence than its position.
            const phone = compact.matches;
            if (phone && !stopped) ({ turn, peak } = path(elapsed));
            if (elapsed >= 32 || drag || stopped || (!phone && peak > 0.01) || Math.abs(target + pointer - yaw) > 0.01) {
              last = now;
              if (!stopped) {
                time += elapsed / 1000;
                if (!phone) ({ turn, peak } = path(elapsed));
              }
              const ease = stopped
                ? 1
                : 1 - Math.exp(-elapsed / (drag ? 18 : 115));
              yaw += (target + pointer - yaw) * ease;
              pitch += (tilt - pitch) * ease;
              // Keep the two halves synchronized with the tooth's render clock.
              if (!stopped && turn < 0.05) {
                const angle = 38 + time * 46 + 14 * Math.sin(yaw);
                for (const light of lights)
                  light.setAttribute("transform", "rotate(" + angle + ")");
                field.style.translate =
                  22 * Math.sin(yaw) + "px " + 38 * pitch + "px";
              }
              if (turn < 1 || stopped) {
                model.draw(
                  (yaw + 0.105 * Math.sin(time * 0.74)) * (1 - turn) +
                    (phone ? 0.56 * peak : turn * 2 * Math.PI),
                  (pitch + 0.04 * Math.sin(time * 0.95)) * (1 - turn) +
                    0.34 * peak,
                  0.5 * Math.sin(time) + 0.85 * peak,
                );
                surface.parentElement.classList.add("rendered");
              }
            }
            if (!stopped) queue();
          }
          function queue() {
            if (!frame && inside && !document.hidden)
              frame = requestAnimationFrame(draw);
          }
          function followScroll() {
            if (!stopped && !inside) ({ turn, peak } = path());
          }
          function release() {
            drag = null;
            pointer = tilt = 0;
          }
          function rotate(step) {
            // Reset by the shortest arc even after several complete turns.
            target =
              step === 0
                ? Math.round(yaw / (2 * Math.PI)) * 2 * Math.PI
                : target + step;
            queue();
          }
          controls.current = {
            rotate,
            stop(value) {
              stopped = value;
              if (value) {
                target = yaw;
                pointer = 0;
                tilt = pitch;
              } else {
                tilt = 0;
                followScroll();
                queue();
              }
            },
          };
          hero.classList.add("turning");
          observer = new IntersectionObserver(([entry]) => {
            inside = entry.isIntersecting;
            hero.classList.toggle("away", !inside);
            ({ turn, peak } = path());
            if (inside) queue();
          });
          observer.observe(hero);
          followScroll();
          window.addEventListener("scroll", followScroll, {
            passive: true,
            signal,
          });
          window.addEventListener(
            "resize",
            () => {
              followScroll();
              queue();
            },
            { signal },
          );
          document.addEventListener("visibilitychange", queue, { signal });
          surface.addEventListener("webglcontextlost", clear, { signal });
          surface.addEventListener(
            "pointerdown",
            (e) => {
              if (!e.isPrimary || e.button !== 0) return;
              surface.setPointerCapture(e.pointerId);
              drag = { x: e.clientX, y: e.clientY, start: yaw };
              pointer = 0;
            },
            { signal },
          );
          surface.addEventListener("lostpointercapture", release, { signal });
          hero.addEventListener(
            "pointerleave",
            () => {
              if (!drag) release();
            },
            { signal },
          );
          hero.addEventListener(
            "pointermove",
            (e) => {
              if (!e.isPrimary) return;
              if (drag) {
                target =
                  drag.start + ((e.clientX - drag.x) * 6) / surface.clientWidth;
                tilt = Math.max(
                  -0.48,
                  Math.min(0.48, (e.clientY - drag.y) * 0.004),
                );
                queue();
              } else if (!stopped && e.pointerType === "mouse") {
                pointer = (e.clientX / innerWidth - 0.5) * 0.28;
                tilt = (e.clientY / innerHeight - 0.5) * 0.13;
              }
            },
            { signal },
          );
        } catch {
          if (!signal.aborted) clear();
        }
      }
      load();
    }
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      dispose?.();
    };
  }, []);
  return (
    <section
      className="iceHero"
      data-paused={paused}
      aria-labelledby="luma-heading"
      ref={group}
    >
      {Dots && <Dots className="iceDots" paused={paused} />}
      <Waves />
      <PearlField />
      <div className="iceFrame">
        <div className="iceIntro">
          <div className="specialty">Family &amp; cosmetic dentistry</div>
          <h1 id="luma-heading">
            <span className="detailLine">Little</span>{" "}
            <span className="detailLine">details.</span> <br />
            <em>
              <span className="smileLine">Big smiles.</span>
              <svg
                className="smileStroke"
                viewBox="0 0 240 30"
                aria-hidden="true"
              >
                <path pathLength="1" d="M4 6 Q106 40 235 4" />
                <path pathLength="1" d="M4 6 Q106 40 235 4" />
              </svg>
              <svg
                className="smileSpark"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <use href="#star" width="32" height="32" y="13" />
                <use href="#star" width="17" height="17" x="29" />
              </svg>
            </em>
          </h1>
          <p>
            From your child’s first checkup to a smile makeover, we’ll talk you
            through every step.
          </p>
          <a className="heroExplore" href="#treatments">
            Explore treatments
            <svg aria-hidden="true">
              <use href="#down" />
            </svg>
          </a>
        </div>
        <HeroVisit />
        <div className="iceScene">
          <div className="pearlGlow" aria-hidden="true" />
          <LightField />
          <LightRibbon />
          <div className="reflection" />
          <div className="iceArt">
            <picture>
              {/* Match the preload. Width descriptors change naturalWidth and
                  cause both WebGL models to allocate the wrong texture size. */}
              <source
                media="(max-width: 760px)"
                srcSet="/assets/ice-molar-720.webp"
              />
              <img
                ref={art}
                src="/assets/ice-molar.webp"
                crossOrigin="anonymous"
                decoding="sync"
                alt="A translucent blue glass molar"
                width="1207"
                height="1303"
                fetchPriority="high"
                draggable="false"
              />
            </picture>
            <canvas ref={canvas} aria-hidden="true" />
          </div>
          <LightRibbon front />
          <Highlights />
          <div className="modelTools">
            <button
              type="button"
              aria-label="Drag to rotate the tooth, click or use arrow keys to turn, Home to reset"
              title="Click to turn, or drag the tooth"
              onClick={() => controls.current?.rotate(Math.PI / 4)}
              onKeyDown={(e) => {
                const step = { ArrowRight: 1, ArrowLeft: -1, Home: 0 }[e.key];
                if (step !== undefined) {
                  e.preventDefault();
                  controls.current?.rotate((step * Math.PI) / 8);
                }
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 32 24">
                <path d="M10 17C5 16 2 14 2 11c0-4 6-7 14-7s14 3 14 7-6 7-14 7m4-4-4 4 4 4" />
              </svg>
              Drag to rotate
            </button>
          </div>
        </div>
      </div>
      <button
        className="sceneToggle"
        aria-label={paused ? "Play hero animation" : "Pause hero animation"}
        onClick={() => {
          controls.current?.stop(!paused);
          pause(!paused);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={paused ? "M7 4l12 8-12 8Z" : "M9 6v12m6-12v12"} />
        </svg>
      </button>
    </section>
  );
}
