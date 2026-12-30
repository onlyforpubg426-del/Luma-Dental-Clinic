import { BranchTabs, Contacts, useClinic } from "./Clinics";
import { useState, useEffect, useImperativeHandle, useRef } from "react";
import { care, profiles } from "../data/catalog";
import { demo } from "../data/estimates";
import { estimate } from "./calculations";
const goals = [
  "Routine care",
  "Smile design",
  "Restore a tooth",
  "Straighten teeth",
  "Tooth removal",
  "Family care",
];

export function PlannerHeading() {
  return (
    <div className="rise plannerHeading">
      <div>
        <small>Treatment planner</small>
        <h2>Plan your treatment</h2>
      </div>
      <p>
        Choose a treatment to see a sample cost. You can change any choice
        before planning a visit.
      </p>
    </div>
  );
}

function PlanMetrics({ level, duration }) {
  const score = { Low: 25, Moderate: 58, High: 88 }[level];
  const [range, unit] = duration.split(" ");
  const values = range.split("–").map(Number);
  const low = values[0],
    high = values.at(-1);
  const limit = {
    mo: high > 12 ? 24 : 12,
    min: 60,
    hour: 2,
    visit: 6,
    visits: 6,
  }[unit];
  return (
    <div className="planMetrics">
      <div>
        <b>Complexity</b>
        <div className="complexityDial">
          <svg aria-hidden="true" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="17" />
            <circle
              cx="20"
              cy="20"
              r="17"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - score}
            />
          </svg>
          <strong>{score}%</strong>
        </div>
        <span className="level">{level}</span>
      </div>
      <div>
        <b>Time</b>
        <strong>{duration.replace("mo", "months").replace("–", " to ")}</strong>
        <div className="timeScale" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              className={
                (i * limit) / 12 < low
                  ? "minimum"
                  : (i * limit) / 12 < high
                    ? "maximum"
                    : ""
              }
            />
          ))}
        </div>
        <div className="ticks" aria-hidden="true">
          <span>0</span>
          <span>{limit / 2}</span>
          <span>{limit}</span>
        </div>
        <small>Sample timeline</small>
      </div>
    </div>
  );
}
const money = (value) => value.toLocaleString("en-US");
function StepTitle({ number, children }) {
  return (
    <h3 className="planStep">
      <span>{number}</span>
      {children}
    </h3>
  );
}
const nums = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 48, 47, 46,
  45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
];
const toothName = (n) =>
  [
    "",
    "central incisor",
    "lateral incisor",
    "canine",
    "first premolar",
    "second premolar",
    "first molar",
    "second molar",
    "third molar (wisdom tooth)",
  ][n % 10];
const label = (n) =>
  "FDI " +
  n +
  " · " +
  ["", "Upper right", "Upper left", "Lower left", "Lower right"][
    Math.floor(n / 10)
  ] +
  " " +
  toothName(n);
export default function TreatmentPlanner({ ref }) {
  const { clinic, setService } = useClinic();
  const [id, method] = useState(6),
    [extra, consult] = useState(false),
    [selected, set] = useState(new Set([11])),
    [hover, describe] = useState(0);
  const [ready, loaded] = useState(false),
    [chart, toggle] = useState(true),
    [open, jaw] = useState(false);
  const canvas = useRef(),
    model = useRef(),
    box = useRef();
  const s = care[id],
    last = hover || [...selected].at(-1),
    { total, mult } = estimate(s, selected.size, extra);
  const [level, duration] = demo[id];
  const perTooth = s.unit === "Tooth";
  const rate = "PKR " + money(s.lo * 1000) + " – " + money(s.hi * 1000);
  const basis = perTooth
    ? mult + " " + (mult === 1 ? "tooth" : "teeth")
    : "1 " + s.unit.toLowerCase();
  function choose(n) {
    describe(0);
    set((prev) => {
      const next = new Set(prev);
      if (!next.delete(n)) next.add(n);
      return next;
    });
  }
  function change(i) {
    method(i);
    setService(i);
    if (location.pathname === "/costs/") {
      const url = new URL(location.href);
      url.searchParams.set("service", i);
      history.replaceState(history.state, "", url);
    }
    consult(false);
  }
  useImperativeHandle(ref, () => ({
    plan(i) {
      change(i);
      const target = document.getElementById("planner");
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    },
  }));
  useEffect(() => {
    const service = new URLSearchParams(location.search).get("service");
    if (service && care[service]?.slug) {
      method(Number(service));
      setService(Number(service));
    }
  }, [setService]);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const observer = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        try {
          const engine = await import("./dentalArch");
          if (signal.aborted) return;
          const instance = await engine.create(
            canvas.current,
            describe,
            choose,
            signal,
          );
          if (signal.aborted) return instance.dispose();
          model.current = instance;
          loaded(true);
          toggle(box.current.contains(document.activeElement));
        } catch {
          if (!signal.aborted) toggle(true);
        }
      },
      { rootMargin: "480px" },
    );
    observer.observe(box.current.closest(".planner"));
    return () => {
      controller.abort();
      observer.disconnect();
      model.current?.dispose();
      model.current = null;
    };
  }, []);
  useEffect(() => {
    model.current?.update(selected);
  }, [selected, ready, chart]);
  function turn(action) {
    model.current?.move(action);
    if (action === "Front") jaw(false);
    if (action === "Open") jaw(!open);
  }
  return (
    <div className="planner">
      <div className="choices">
        <div className="planHead">
          <StepTitle number="01">Your goal</StepTitle>
          <button
            className="reset"
            onClick={() => {
              change(6);
              set(new Set([11]));
              describe(0);
              turn("Front");
              toggle(!ready);
            }}
          >
            Reset plan ↺
          </button>
        </div>
        <div className="planGoals" role="group" aria-label="Your goal">
          {goals.map((g, i) => (
            <button
              key={g}
              data-goal={i}
              aria-pressed={s.g === i}
              onClick={() => {
                if (i !== s.g) change(care.findIndex((a) => a.g === i));
              }}
            >
              <span>{g}</span>
            </button>
          ))}
        </div>
        <div className="planMethod">
          <h4 className="methodLabel">Choose a treatment</h4>
          <div
            className="methodOptions"
            role="group"
            aria-label="Preferred method"
          >
            {care.map(
              (item, i) =>
                item.g === s.g && (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={i === id}
                    onClick={() => change(i)}
                  >
                    {item.name}
                  </button>
                ),
            )}
          </div>
          <select
            id="method"
            aria-label="Preferred method"
            value={id}
            onChange={(e) => change(+e.target.value)}
          >
            {care.map(
              (item, i) =>
                item.g === s.g && (
                  <option key={i} value={i}>
                    {item.name}
                  </option>
                ),
            )}
          </select>
          <div className="unitCost">
            {rate} <span>per {s.unit.toLowerCase()}</span>
          </div>
          <a href="#estimate" className="jumpEstimate">
            View estimate ↓
          </a>
        </div>
      </div>
      <div className="model">
        <div className="spread">
          <StepTitle number="02">
            {perTooth ? "Choose teeth" : "Explore teeth"}
          </StepTitle>
          <button
            className="view"
            aria-controls="tooth-chart"
            aria-expanded={chart}
            hidden={!ready}
            onClick={() => toggle(!chart)}
          >
            {chart ? "3D model" : "Full chart"}
          </button>
        </div>
        <div className="spread selectionBar">
          <span className="count">{selected.size} selected</span>
          <button
            className="all"
            onClick={() => {
              set(new Set(selected.size === 32 ? [] : nums));
              describe(0);
            }}
          >
            {selected.size === 32 ? "Deselect all" : "Select all"}
          </button>
          <button
            className="clear"
            disabled={!selected.size}
            onClick={() => {
              set(new Set());
              describe(0);
            }}
          >
            Clear
          </button>
        </div>
        <p className="modelPrompt">
          {perTooth
            ? "Tap a tooth to add or remove it. Your estimate updates as you go."
            : "Optional. This fee is per " +
              s.unit.toLowerCase() +
              ", so selecting teeth won’t change it."}
        </p>
        <a href="#estimate" className="runningTotal">
          <span>Estimate ↓</span>
          <b>{mult ? "PKR " + total : total}</b>
        </a>
        <div className="viewport" hidden={chart}>
          <canvas
            ref={canvas}
            aria-label="Rotate the adult teeth by dragging. Use the chart for keyboard selection."
          />
          <div className="turn">
            {["Left", "Front", "Open", "Right"].map((action, i) => (
              <button
                key={action}
                data-turn={action}
                aria-label={
                  i === 0 ? "Rotate left" : i === 3 ? "Rotate right" : undefined
                }
                onClick={() => turn(action)}
              >
                {["↶", "Front", open ? "Close jaw" : "Open jaw", "↷"][i]}
              </button>
            ))}
          </div>
          <small>Drag to rotate · Tap to select</small>
        </div>
        <div
          className="teeth chart"
          id="tooth-chart"
          role="group"
          aria-label="Adult teeth by FDI number"
          hidden={!chart}
          ref={box}
        >
          {nums.map((n) => (
            <button
              key={n}
              data-n={n}
              aria-label={label(n)}
              aria-pressed={selected.has(n)}
              onClick={() => choose(n)}
              onFocus={() => describe(n)}
              onBlur={() => describe(0)}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="toothInfo" aria-live="polite">
          {last
            ? label(last).split(" · ").reverse().join(" · ")
            : "Select a tooth to see its name"}
        </div>
        <div className="picked" aria-label="Selected teeth" role="group">
          {[...selected].map((n) => (
            <button
              key={n}
              title={label(n)}
              aria-label={"Remove " + label(n)}
              onClick={() => choose(n)}
              onMouseEnter={() => describe(n)}
              onMouseLeave={() => describe(0)}
            >
              {n} ×
            </button>
          ))}
        </div>
      </div>
      <div className="result" id="estimate" tabIndex="-1">
        <StepTitle number="03">Your estimate</StepTitle>
        <div className="quotePanel">
          <div
            aria-live="polite"
            aria-atomic="true"
            className={"price" + (total.length > 19 ? " longPrice" : "")}
          >
            <small>Sample cost · PKR</small>
            <strong key={total}>{total}</strong>
            <div className="costLine">
              <span>{s.name}</span>
              <span>· {basis}</span>
            </div>
            {extra && mult > 0 && (
              <div className="costLine">
                <span>Consultation included</span>
                <span>PKR 2,500</span>
              </div>
            )}
          </div>
          <label className="extra">
            <input
              type="checkbox"
              checked={extra}
              onChange={(e) => consult(e.target.checked)}
            />
            <span>Add consultation</span>
            <span>+ PKR 2,500</span>
          </label>
        </div>
        <h4 className="methodLabel">Choose a clinic</h4>
        <BranchTabs label="Planner branch" />
        <button className="pill primary" data-book={id}>
          Plan a visit ↗
        </button>
        <Contacts
          quote={
            "I would like a written quote for " +
            s.name.toLowerCase() +
            " at Luma " +
            clinic.name +
            ". My sample plan covers " +
            basis +
            "."
          }
        />
        <details className="planMore">
          <summary>Steps and timing</summary>
          <ol className="phaseList" key={id}>
            {s.steps.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ol>
          <PlanMetrics level={level} duration={duration} />
        </details>
        <details className="planMore planTeam">
          <summary>Matching dentists</summary>
          <p className="matches">
            {[...s.team].map((d) => (
              <a key={d} href={"/team/" + d + "/"}>
                <img
                  loading="lazy"
                  alt=""
                  src={"/assets/profile-" + d + ".webp"}
                />
                <span>
                  {profiles[d][0]}
                  <small>{profiles[d][1].split(" · ").at(-1)}</small>
                </span>
              </a>
            ))}
          </p>
        </details>
        <small>
          Sample fees and fictional profiles. A dentist can confirm your
          treatment and cost at a visit.
        </small>
      </div>
    </div>
  );
}
