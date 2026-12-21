import { useEffect, useRef, useState } from "react";
import { care, groups, profiles } from "../data/catalog";
import { prompts } from "../data/finder";
import SpotlightCard from "../components/react-bits/SpotlightCard";

function StudioNumbers() {
  const root = useRef();
  const [Counter, load] = useState(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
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
      <a href="/treatments/">
        <b>{number(care.length)}</b> Treatments ↗
      </a>
      <a href="/team/">
        <b>{number(profiles.length - 1)}</b> Dentists ↗
      </a>
    </div>
  );
}

export default function Finder({ onPlan }) {
  return (
    <section id="treatments" className="finder" aria-labelledby="care-title">
      <div className="finderHeading rise">
        <div>
          <div className="eyeline">Treatment finder</div>
          <h2 id="care-title">
            What brings <em>you in?</em>
          </h2>
        </div>
        <StudioNumbers />
      </div>
      <div className="finderBody">
        <div
          className="finderTabs"
          role="tablist"
          aria-label="Treatment groups"
        >
          {groups.map((group, i) => (
            <a
              role="tab"
              href={"#care-" + i}
              id={"choose-" + i}
              key={group}
              aria-controls={"care-" + i}
              aria-selected={i === 0}
              tabIndex={i === 0 ? 0 : -1}
              aria-label={group}
            >
              {group.replace(" dentistry", "")}
            </a>
          ))}
        </div>
        {groups.map((group, g) => {
          const [intro, initial, action] = prompts[g];
          return (
            <section
              className="finderPanel"
              key={group}
              role="tabpanel"
              id={"care-" + g}
              aria-labelledby={"choose-" + g}
              hidden={g !== 0}
            >
              <div className="finderNote">
                <p>{intro}</p>
                {g < 4 ? (
                  <button data-detail={g}>View details +</button>
                ) : (
                  <a href={"/treatments/?group=" + g}>View category ↗</a>
                )}
              </div>
              <div className="finderGrid">
                {care.map(
                  (s, i) =>
                    s.g === g && (
                      <SpotlightCard
                        key={s.slug}
                        theme="light"
                        spotlightColor="#c8ed65"
                        intensity={1}
                        flare={false}
                      >
                        <a
                          className="finderArt"
                          href={"/treatments/" + s.slug + "/"}
                        >
                          <img
                            loading="lazy"
                            src={"/assets/care-" + i + ".webp"}
                            alt=""
                            width="460"
                            height="460"
                          />
                          <h3>
                            {s.name}
                            <svg aria-hidden="true">
                              <use href="#up-right" />
                            </svg>
                          </h3>
                        </a>
                        <p>
                          Sample from PKR{" "}
                          {(s.lo * 1000).toLocaleString("en-US")} /{" "}
                          {s.unit.toLowerCase()}
                        </p>
                        <div className="finderActions">
                          <button
                            onClick={(event) => onPlan(i, event.currentTarget)}
                            aria-label={"Estimate cost for " + s.name}
                          >
                            Estimate cost
                          </button>
                          <a
                            href={"/team/?service=" + i}
                            title={[...s.team]
                              .map((n) => profiles[n][0])
                              .join(", ")}
                            aria-label={
                              "Dentists for " + s.name + ", sample profiles"
                            }
                          >
                            <span className="matches" aria-hidden="true">
                              {[...s.team].slice(0, 2).map((n) => (
                                <img
                                  key={n}
                                  loading="lazy"
                                  src={"/assets/profile-" + n + ".webp"}
                                  alt=""
                                />
                              ))}
                            </span>{" "}
                            Dentists ↗
                          </a>
                        </div>
                      </SpotlightCard>
                    ),
                )}
              </div>
              <div className="pair">
                <button className="pill primary" data-book={initial}>
                  {action}
                  <svg aria-hidden="true">
                    <use href="#up-right" />
                  </svg>
                </button>
                <a className="moreLink" href="/treatments/">
                  All 16 treatments ↗
                </a>
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
