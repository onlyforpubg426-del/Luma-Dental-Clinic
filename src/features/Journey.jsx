const steps = [
  [
    "On arrival",
    "Start with a conversation.",
    "Bring your questions and any recent records. Tell us what brings you in and what would make your visit more comfortable.",
    "profile-1",
  ],
  [
    "In the chair",
    "At your own pace.",
    "Talk through your priorities together. Ask your dentist to explain each step before the exam, and agree on a signal to pause.",
    "needs-1",
  ],
  [
    "Before leaving",
    "A plan to take home.",
    "Discuss your options, request a written estimate and take time to decide what feels right for you.",
    "needs-5",
  ],
];

export default function Journey() {
  return (
    <section className="journey" aria-labelledby="journey-title">
      <div className="tour">
        <div className="tourTop">
          <h2 id="journey-title">
            Your <em>first visit.</em>
          </h2>
          <a href="#smiles">Skip to smiles ↓</a>
        </div>
        <div className="tourNav">
          {steps.map(([title], i) => (
            <button key={title} type="button" aria-controls={"moment-" + i}>
              <span>0{i + 1}</span> {title}
            </button>
          ))}
        </div>
        <div className="tourWindow">
          <div className="tourTrack">
            {steps.map(([title, heading, description, image], i) => (
              <article key={title} id={"moment-" + i}>
                <div className="tourImage">
                  <img
                    loading="lazy"
                    src={"/assets/" + image + ".webp"}
                    alt=""
                  />
                </div>
                <div>
                  <small>
                    0{i + 1}　/　{title}
                  </small>
                  <h3>{heading}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <a className="tourGuide" href="/visit/first-visit/">
          Read the first visit guide ↗
        </a>
      </div>
    </section>
  );
}
