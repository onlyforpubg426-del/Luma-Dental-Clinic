import TreatmentArt from "../components/TreatmentArt";
import TreatmentStage from "./TreatmentStage";
import { motionAllowed, reducedMotion } from "./motionPolicy";
import { useEffect, useRef, useState } from "react";
import { care, groups, profiles } from "../data/catalog";
function StudioNumbers() {
  const root = useRef();
  const [Counter, load] = useState(null);
  useEffect(() => {
    const motion = motionAllowed();
    let active = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("../components/react-bits/CountUp")
          .then(({ default: CountUp }) => {
            if (active && motion.matches) load(() => CountUp);
          })
          .catch(() => {
            /* The server-rendered counts are sufficient offline. */
          });
      },
      { rootMargin: "220px" },
    );
    function sync() {
      if (motion.matches) observer.observe(root.current);
      else {
        observer.disconnect();
        load(null);
      }
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      active = false;
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);
  const number = (n) => (Counter ? <Counter to={n} duration={0.9} /> : n);
  return (
    <div className="studioNumbers" ref={root}>
      <button data-explore="" aria-haspopup="dialog" className="compareLink">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2v20M8 5H4q-2 0-2 2v10q0 2 2 2h4M16 5h4q2 0 2 2v10q0 2-2 2h-4" />
        </svg>
        Compare treatments
      </button>
      <a href="/treatments/">
        <b>{number(care.length)}</b> Treatments ↗
      </a>
      <a href="/team/">
        <b>{number(profiles.length - 1)}</b> Dentists ↗
      </a>
    </div>
  );
}

const categories = [
  "Featured",
  ...groups.map((g) => g.replace(" dentistry", "")),
];
const featured = [6, 10, 9, 4, 3, 11];
const panelId = (i) => (i === 0 ? "featured" : "care-" + (i - 1));
export default function Finder({ onPlan }) {
  const [active, select] = useState(0),
    [open, expand] = useState(null);
  const tabs = useRef(),
    cards = useRef({}),
    panel = useRef();
  function choose(i) {
    select(i);
    expand(null);
    history.replaceState(history.state, "", "#" + panelId(i));
  }
  useEffect(() => {
    function follow() {
      const i = categories.findIndex(
        (_, n) => location.hash === "#" + panelId(n),
      );
      if (i >= 0) {
        select(i);
        expand(null);
        requestAnimationFrame(() => {
          if (location.hash !== "#" + panelId(i) || !tabs.current) return;
          tabs.current.scrollIntoView({ block: "start", behavior: "instant" });
          tabs.current.children[i].focus({ preventScroll: true });
        });
      }
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  useEffect(() => {
    if (open === null || !panel.current) return;
    const details = panel.current;
    const bounds = details.getBoundingClientRect();
    if (bounds.bottom > innerHeight || bounds.top < 80)
      details.scrollIntoView({ block: "nearest" });
  }, [open]);
  function keyboard(e, i) {
    const n = categories.length;
    const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: n - 1 }[
      e.key
    ];
    if (to == null) return;
    e.preventDefault();
    const pos = (to + n) % n;
    choose(pos);
    tabs.current.children[pos].focus();
  }
  function close() {
    cards.current[open]?.focus();
    expand(null);
  }
  return (
    <section id="treatments" className="services" aria-labelledby="care-title">
      <div className="servicesHeading">
        <div>
          <div className="eyeline">Treatment finder</div>
          <h2 id="care-title">
            What brings <em>you in?</em>
          </h2>
        </div>
        <StudioNumbers />
      </div>
      <div
        className="finderTabs"
        ref={tabs}
        role="tablist"
        aria-label="Treatment groups"
      >
        {categories.map((title, i) => (
          <button
            key={title}
            role="tab"
            id={"tab-" + panelId(i)}
            aria-selected={active === i}
            aria-controls={panelId(i)}
            tabIndex={active === i ? 0 : -1}
            onKeyDown={(e) => keyboard(e, i)}
            onClick={() => choose(i)}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="treatmentSequence">
        <TreatmentStage selected={open} group={active} />
        {categories.map((title, i) => {
          const ids =
            i === 0
              ? featured
              : care.flatMap((s, id) => (s.g === i - 1 ? [id] : []));
          return (
            <div
              key={title}
              className="serviceGrid"
              role="tabpanel"
              aria-labelledby={"tab-" + panelId(i)}
              id={panelId(i)}
              hidden={active !== i}
              onKeyDown={(e) => {
                if (e.key === "Escape" && open !== null) close();
              }}
            >
              {ids.map((id, j) => {
                const s = care[id],
                  shown = active === i && open === id;
                return (
                  <div className="serviceCell" key={s.slug}>
                    <button
                      className="serviceTile"
                      data-group={groups[s.g].replace(" dentistry", "")}
                      onPointerMove={(e) => {
                        if (
                          e.pointerType !== "mouse" ||
                          reducedMotion().matches
                        )
                          return;
                        const card = e.currentTarget;
                        const box = card.getBoundingClientRect();
                        card.style.setProperty(
                          "--spot-x",
                          e.clientX - box.left + "px",
                        );
                        card.style.setProperty(
                          "--spot-y",
                          e.clientY - box.top + "px",
                        );
                      }}
                      style={{ "--delay": (j % 3) * 72 + "ms" }}
                      ref={(node) => {
                        if (active === i) cards.current[id] = node;
                      }}
                      aria-expanded={shown}
                      onClick={() => expand(shown ? null : id)}
                    >
                      <div className="artSlot">
                        <TreatmentArt id={id} />
                      </div>
                      <span>
                        {s.name}
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          <path d="M5 12h14M12 5v14" />
                        </svg>
                      </span>
                    </button>
                    <div
                      hidden={!shown}
                      ref={shown ? panel : null}
                      className="serviceDetails"
                      style={{
                        "--row3": Math.floor(j / 3) + 2,
                        "--row2": Math.floor(j / 2) + 2,
                        "--row1": j + 2,
                      }}
                    >
                      <div>
                        <h3>{s.name}</h3>
                        <p>{s.intro}</p>
                        <strong>
                          Sample fee · PKR{" "}
                          {(s.lo * 1000).toLocaleString("en-US")} –{" "}
                          {(s.hi * 1000).toLocaleString("en-US")} per{" "}
                          {s.unit.toLowerCase()}
                        </strong>
                      </div>
                      <div className="serviceActions">
                        <button
                          className="pill primary"
                          onClick={() => onPlan(id, cards.current[id])}
                        >
                          Estimate cost
                        </button>
                        <a
                          href={"/team/?service=" + id}
                          title={[...s.team]
                            .map((d) => profiles[d][0])
                            .join(", ")}
                        >
                          Matching dentists ↗
                        </a>
                        <a href={"/treatments/" + s.slug + "/"}>
                          Full details ↗
                        </a>
                        <button
                          className="text-link"
                          data-explore={id}
                          aria-haspopup="dialog"
                        >
                          Compare
                        </button>
                      </div>
                      <button
                        className="close"
                        aria-label={"Close " + s.name + " details"}
                        onClick={close}
                      >
                        <svg>
                          <use href="#close" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <a className="moreLink" href="/treatments/">
        All {care.length} treatments ↗
      </a>
    </section>
  );
}
