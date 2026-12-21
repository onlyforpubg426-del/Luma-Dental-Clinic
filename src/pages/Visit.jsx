import { Patients } from "../components/Shared";
export default function Visit() {
  return (
    <>
      <div className="opening rise">
        <div>
          <small className="label">Visiting the studio</small>
          <h1>
            Visit <em>Luma.</em>
          </h1>
          <p>
            Get to know the team and plan what to bring to your appointment.
          </p>
          <div className="pair">
            <button className="pill primary" data-book="">
              Book a visit ↗
            </button>
            <a href="/visit/first-visit/">First visit guide ↗</a>
          </div>
        </div>
        <div className="object" style={{ backgroundPosition: "100% 100%" }} />
      </div>
      <Patients />
      <section className="studio">
        <div className="rise">
          <small className="label">Clinic preview</small>
          <h2>
            Plan <em>ahead.</em>
          </h2>
        </div>
        <details>
          <summary>{"Directions & access"}</summary>
          <p>
            This preview has no verified clinic address. Before travelling,
            confirm the location, parking and any step-free access you need with
            the clinic.
          </p>
        </details>
        <details>
          <summary>{"Hours & appointments"}</summary>
          <p>
            Opening hours and contact details are unverified. The booking
            preview lets you review your preferences without reserving a time.
          </p>
        </details>
        <a href="/team/">Meet the team ↗</a>
      </section>
    </>
  );
}
