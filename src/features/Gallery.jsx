import { useState, useEffect, useRef } from "react";
import { stories } from "../data/stories";
import { care } from "../data/catalog";
export default function Gallery() {
  const [index, select] = useState(0),
    [x, split] = useState(50),
    [paired, pair] = useState(false),
    drag = useRef();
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
    split(Math.max(0, Math.min(100, (100 * (e.clientX - b.left)) / b.width)));
  }
  function end(e, cancel) {
    if (!drag.current) return;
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
              drag.current = { id: e.pointerId, x };
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.classList.add("dragging");
              if (e.pointerType === "mouse") move(e);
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
              onChange={(e) => split(+e.target.value)}
            />
          </div>
          <div className="viewOptions">
            <span className="dragHint">
              {paired ? "Before & after" : "Drag to compare"}
            </span>
            <button
              className="side"
              aria-pressed={paired}
              onClick={() => pair(!paired)}
            >
              {paired ? "Use slider" : "Side by side"}
            </button>
          </div>
        </div>
        <div className="caseStory" aria-live="polite">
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
