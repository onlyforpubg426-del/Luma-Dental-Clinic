export default function Faq() {
  return (
    <>
      <section className="studio">
        <div className="rise">
          <small className="label">Frequently asked questions</small>
          <h1>
            Before <em>you visit.</em>
          </h1>
        </div>
        <details>
          <summary>Which treatment should I select?</summary>
          <p>Choose Help me decide for a general consultation.</p>
        </details>
        <details>
          <summary>Can I choose my dentist?</summary>
          <p>
            Choose a treatment to see matching profiles, or select No
            preference.
          </p>
        </details>
        <details>
          <summary>Are the prices confirmed?</summary>
          <p>
            The <a href="/costs/">estimator</a> shows illustrative PKR figures
            only. Ask for an individual quote at your visit.
          </p>
        </details>
        <details>
          <summary>What should I bring?</summary>
          <p>
            <a href="/visit/first-visit/">See our first visit guide ↗</a>
          </p>
        </details>
        <details>
          <summary>Will I receive a confirmation?</summary>
          <p>
            This private preview lets you review your choices without reserving
            a time.
          </p>
        </details>
        <button className="pill primary" data-book="">
          Book a visit ↗
        </button>
      </section>
    </>
  );
}
