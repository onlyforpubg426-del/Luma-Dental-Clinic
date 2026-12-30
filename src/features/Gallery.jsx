import { useState, useEffect, useRef } from "react";
import { stories } from "../data/stories";
import { reducedMotion } from "./motionPolicy";
import { care } from "../data/catalog";
import TreatmentArt from "../components/TreatmentArt";
export default function Gallery() {
  const [index, select] = useState(0),
    [x, split] = useState(50),
    [paired, pair] = useState(false),
    [playing, play] = useState(false),
    elapsed = useRef(0),
    drag = useRef();
  useEffect(() => {
    if (!playing) return;
    const motion = reducedMotion();
    const stop = () => play(false);
    let frame, previous;
    function sweep(now) {
      elapsed.current += now - (previous ?? now);
      previous = now;
      const t = Math.min(elapsed.current / 4000, 1);
      split(50 + 50 * Math.sin(2 * Math.PI * t));
      if (t < 1) frame = requestAnimationFrame(sweep);
      else {
        elapsed.current = 0;
        stop();
      }
    }
    motion.addEventListener("change", stop);
    frame = requestAnimationFrame(sweep);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", stop);
    };
  }, [playing]);
  useEffect(
    () =>
      select(
        Math.max(
          0,
          stories.findIndex(
            ([id]) =>
              id ===
              Number(new URLSearchParams(location.search).get("service")),
          ),
        ),
      ),
    [],
  );
  const [id, name, title, goal, story, before, after] = stories[index],
    s = care[id];
  function move(e) {
    if (drag.current?.id !== e.pointerId) return;
    const b = e.currentTarget.getBoundingClientRect();
    split(Math.max(0, Math.min(100, (100 * (e.clientX - b.left - drag.current.offset)) / b.width)));
  }
  function end(e, cancel) {
    if (drag.current?.id !== e.pointerId) return;
    if (cancel) split(drag.current.x);
    else move(e);
    drag.current = null;
    e.currentTarget.classList.remove("dragging");
  }
  return (
    <>
      <div className="casebar" role="group" aria-label="Choose a smile story">
        {stories.map(([n], i) => (
          <button
            key={n}
            aria-pressed={i === index}
            onClick={() => {
              if (index !== i) {
                elapsed.current = 0;
                play(false);
                select(i);
                if (location.pathname === "/smile-gallery/") {
                  const url = new URL(location.href);
                  url.searchParams.set("service", n);
                  history.replaceState(history.state, "", url);
                }
                split(50);
              }
            }}
          >
            <TreatmentArt id={n} />
            {care[n].name}
          </button>
        ))}
      </div>
      <div className="showcase">
        <div>
          <div
            className={
              "compare" +
              (paired ? " paired" : "") +
              (x < 22 ? " hideBefore" : x > 78 ? " hideAfter" : "")
            }
            style={{ "--split": x + "%" }}
            onPointerDown={(e) => {
              if (paired || !e.isPrimary || e.button !== 0) return;
              elapsed.current = 0;
              play(false);
              // Keep the grabbed part of the handle under the pointer.
              const bounds = e.currentTarget.getBoundingClientRect();
              const delta = e.clientX - bounds.left - bounds.width * x / 100;
              const offset = Math.abs(delta) <= 24 ? delta : 0;
              drag.current = { id: e.pointerId, x, offset };
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.classList.add("dragging");
              if (e.pointerType === "mouse" && !offset) move(e);
            }}
            onPointerMove={move}
            onPointerUp={(e) => end(e, false)}
            onLostPointerCapture={(e) => end(e, true)}
            onPointerCancel={(e) => end(e, true)}
          >
            <div className="photoPair revealPair" key={index}>
              {[
                ["After", after],
                ["Before", before],
              ].map(([side, alt]) => (
                <figure className={side.toLowerCase()} key={side}>
                  <img
                    alt={"AI illustration · " + alt}
                    loading="lazy"
                    width="1254"
                    height="1254"
                    src={"/assets/smile-case-" + index + ".webp"}
                  />
                  <figcaption>{side}</figcaption>
                </figure>
              ))}
            </div>
            <span className="divider">
              <span>
                <svg
                  viewBox="0 0 28 18"
                  width="26"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M10 3 4 9l6 6m8-12 6 6-6 6" />
                </svg>
              </span>
            </span>
            <input
              aria-label="Reveal before image"
              type="range"
              min="0"
              max="100"
              step="1"
              value={Math.round(x)}
              aria-valuetext={
                Math.round(x) + "% before, " + (100 - Math.round(x)) + "% after"
              }
              hidden={paired}
              onChange={(e) => {
                elapsed.current = 0;
                play(false);
                split(+e.target.value);
              }}
            />
          </div>
          <div className="viewOptions">
            <span className="dragHint">
              {paired ? "Before & after" : "Drag to compare"}
            </span>
            {!paired && (
              <button className="playCompare" onClick={() => play(!playing)}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d={playing ? "M7 4v12m6-12v12" : "M5 3l11 7-11 7z"} />
                </svg>
                {playing ? "Pause" : "Play reveal"}
              </button>
            )}
            <button
              className="side"
              aria-pressed={paired}
              onClick={() => {
                play(false);
                pair(!paired);
              }}
            >
              {paired ? "Use slider" : "Side by side"}
            </button>
          </div>
        </div>
        <div className="caseStory" key={index} aria-live="polite">
          <small className="label">
            0{index + 1} / 04 &nbsp; {name}’s story
          </small>
          <h3>{title}</h3>
          <p>{goal}</p>
          <p>{story}</p>
          <a href={"/treatments/" + s.slug + "/"}>
            Explore {s.name.toLowerCase()} ↗
          </a>
        </div>
      </div>
    </>
  );
}
