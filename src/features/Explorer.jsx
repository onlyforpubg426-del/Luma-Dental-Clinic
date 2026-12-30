import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { care, groups, profiles } from "../data/catalog";
import TreatmentArt from "../components/TreatmentArt";
import Dialog from "../components/Dialog";

function cost(amount) {
  return (amount * 1000).toLocaleString("en-US");
}

function Treatment({ id, close }) {
  const item = care[id];
  return (
    <article>
      <div className="previewArt">
        <TreatmentArt id={id} />
      </div>
      <small>{groups[item.g]}</small>
      <h3>{item.name}</h3>
      <p>{item.intro}</p>
      <div>
        <small>Sample fee per {item.unit.toLowerCase()}</small>
        <a
          className="priceLink"
          href={"/costs/?service=" + id + "#planner"}
          onClick={close}
        >
          PKR {cost(item.lo)} – {cost(item.hi)} ↗
        </a>
      </div>
      <div>
        <small>Sample care team</small>
        <a className="doctorLink" href={"/team/?service=" + id} onClick={close}>
          {[...item.team].map((n) => (
            <img
              key={n}
              src={"/assets/profile-" + n + ".webp"}
              alt={profiles[n][0]}
              title={profiles[n][0]}
            />
          ))}
          <span>Meet the team ↗</span>
        </a>
      </div>
      <div>
        <button
          className="pill primary"
          aria-label={"Book a visit for " + item.name}
          data-book={id}
          onClick={close}
        >
          Book a visit
        </button>
        <a
          className="fullLink"
          href={"/treatments/" + item.slug + "/"}
          onClick={close}
        >
          Full details ↗
        </a>
      </div>
    </article>
  );
}

export default function Explorer({ ref }) {
  const dialog = useRef(),
    input = useRef(),
    heading = useRef();
  const [selected, setSelected] = useState([]);
  const [searching, setSearching] = useState(true);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(false);

  function show(ids, search) {
    setSelected(ids);
    setQuery("");
    setSearching(search);
  }
  function open(id = "") {
    show(id === "" ? [] : [Number(id)], id === "");
    setActive(true);
    dialog.current.showModal();
  }
  useImperativeHandle(ref, () => ({ open }));
  useEffect(() => {
    if (!active) return;
    dialog.current.scrollTop = 0;
    (searching ? input : heading).current.focus({ preventScroll: true });
  }, [searching, active, selected]);

  const close = () => dialog.current.close();
  const results = care.flatMap((s, id) => {
    const terms = [
      s.name,
      groups[s.g],
      s.slug,
      ...[...s.team].map((n) => profiles[n][0]),
    ]
      .join(" ")
      .toLowerCase();
    return !selected.includes(id) &&
      query
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((word) => terms.includes(word))
      ? [id]
      : [];
  });
  const first = care[selected[0]];
  const comparing = selected.length === 2;
  return (
    <Dialog
      ref={dialog}
      className="explorer"
      aria-labelledby="exploreTitle"
      onClose={() => setActive(false)}
    >
      <div className="exploreBar">
        {first ? (
          <button
            onClick={() =>
              searching || comparing
                ? show([selected[0]], false)
                : show([], true)
            }
          >
            ← {searching || comparing ? first.name : "All treatments"}
          </button>
        ) : (
          <span>Luma Dental</span>
        )}
        <button
          className="close"
          onClick={close}
          aria-label="Close treatment explorer"
        >
          <svg aria-hidden="true">
            <use href="#close" />
          </svg>
        </button>
      </div>
      <h2 id="exploreTitle" ref={heading} tabIndex={-1}>
        {searching
          ? first
            ? "Compare with"
            : "Find a treatment"
          : comparing
            ? "Compare treatments"
            : "Treatment preview"}
      </h2>
      {active &&
        (searching ? (
          <div className="lookup">
            <input
              ref={input}
              type="search"
              autoComplete="off"
              aria-label="Search treatments, categories or dentists"
              placeholder="Treatment, category or dentist"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results.length)
                  show([...selected, results[0]], false);
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  dialog.current.querySelector(".matches button")?.focus();
                }
              }}
            />
            <small role="status">
              {results.length === 0
                ? "No matches. Try another name or category."
                : results.length +
                  (results.length === 1 ? " treatment" : " treatments")}
            </small>
            <div
              className="matches"
              onKeyDown={(e) => {
                if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
                e.preventDefault();
                if (e.key === "ArrowDown") e.target.nextElementSibling?.focus();
                else (e.target.previousElementSibling || input.current).focus();
              }}
            >
              {results.map((id) => (
                <button key={id} onClick={() => show([...selected, id], false)}>
                  <TreatmentArt id={id} />
                  <span>
                    {care[id].name}
                    <small>{groups[care[id].g]}</small>
                  </span>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <button
              className="addTreatment"
              onClick={() => show([selected[0]], true)}
            >
              {comparing
                ? "Change second treatment"
                : "+ Compare with another treatment"}
            </button>
            <div className="comparison" key={selected.join("-")}>
              {selected.map((id) => (
                <Treatment key={id} id={id} close={close} />
              ))}
            </div>
          </>
        ))}
    </Dialog>
  );
}
