import TreatmentArt from "../components/TreatmentArt";
import { care, groups } from "../data/catalog";
import { Clinicians } from "../components/Shared";
export default function TreatmentDetail({ route }) {
  const i = care.findIndex((s) => s.slug === route.key),
    s = care[i];
  const words = s.name.split(" "),
    last = words.pop();
  const book = (
    <button className="pill primary" data-book={i}>
      Book a visit ↗
    </button>
  );
  return (
    <>
      <div className="opening rise">
        <div>
          <small className="label">
            <a href="/treatments/">{groups[s.g]}</a>
          </small>
          <h1>
            {words.length ? (
              <>
                {words.join(" ")} <em>{last}</em>
              </>
            ) : (
              last
            )}
            .
          </h1>
          <p>{s.intro}</p>
          <a className="feePreview" href={"/costs/?service=" + i + "#planner"}>
            <span>Sample fee per {s.unit.toLowerCase()}</span>
            PKR {(s.lo * 1000).toLocaleString("en-US")} –{" "}
            {(s.hi * 1000).toLocaleString("en-US")} ↗
          </a>
          <div className="careActions">
            {book}
            <button data-explore={i} className="compareLink" aria-haspopup="dialog">Compare treatments</button>
          </div>
        </div>
        <TreatmentArt className="careImage" id={i}/>
      </div>
      <section className="studio">
        <div className="rise">
          <small className="label">Your visit</small>
          <h2>
            What to <em>expect.</em>
          </h2>
        </div>
        <div className="grid sequence">
          {s.steps.map((v, n) => (
            <div className="step" key={n}>
              <small className="label">0{n + 1}</small>
              <h3>{v}</h3>
            </div>
          ))}
        </div>
      </section>
      <section className="studio">
        <div className="rise">
          <small className="label">Sample matches</small>
          <h2>
            Your <em>care team.</em>
          </h2>
        </div>
        <Clinicians ids={s.team} />
      </section>
      <section className="studio">
        <div className="rise">
          <small className="label">Patient guide</small>
          <h2>A closer <em>look.</em></h2>
        </div>
        <details>
          <summary>{s.q}</summary>
          <p>{s.answer}</p>
        </details>
        <details>
          <summary>How are costs worked out?</summary>
          <p>
            Your assessment, materials and number of appointments shape your
            quote.{" "}
            <a href={"/costs/?service=" + i + "#planner"}>
              Explore the sample estimator ↗
            </a>
          </p>
        </details>
        <div className="spread">
          <a
            href={
              "/smile-gallery/" +
              ([3, 4, 6, 11].includes(i) ? "?service=" + i : "")
            }
          >
            View gallery ↗
          </a>
          {book}
        </div>
      </section>
    </>
  );
}


