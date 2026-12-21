export default function FirstVisit() {
  return (
    <>
      <div className="opening rise">
        <div>
          <small className="label">Patient guide</small>
          <h1>
            Your <em>first visit.</em>
          </h1>
          <p>
            Bring your questions, recent records and a list of medicines. Tell
            us what would make the appointment more comfortable.
          </p>
          <button className="pill primary" data-book="">
            Book a visit ↗
          </button>
        </div>
        <img
          className="careImage"
          src="/assets/needs-1.webp"
          alt="A patient meeting her dentist"
        />
      </div>
      <section className="studio">
        <div className="rise">
          <small className="label">Three moments</small>
          <h2>
            At the <em>studio.</em>
          </h2>
        </div>
        <details>
          <summary>01 · On arrival</summary>
          <p>Share what brings you in and any concerns about the visit.</p>
        </details>
        <details>
          <summary>02 · In the chair</summary>
          <p>
            Discuss your priorities and ask the dentist to explain each step
            before the exam.
          </p>
        </details>
        <details>
          <summary>03 · Before leaving</summary>
          <p>
            Review the options, request a written estimate and take time to
            decide.
          </p>
        </details>
      </section>
    </>
  );
}
