import TreatmentPlanner from "../features/TreatmentPlanner";
export default function Costs() {
  return (
    <>
      <section className="studio">
        <div className="rise">
          <small className="label">Your consultation</small>
          <h1>
            Understanding <em>costs.</em>
          </h1>
        </div>
        <p>
          Materials, the number of visits and the work involved shape your
          quote. Explore a sample below, then ask for an itemized plan at your
          consultation.
        </p>
      </section>
      <section className="studio" id="planner">
        <div className="rise">
          <small className="label">Interactive planner</small>
          <h2>
            Plan your <em>treatment.</em>
          </h2>
        </div>
        <TreatmentPlanner />
      </section>
    </>
  );
}
