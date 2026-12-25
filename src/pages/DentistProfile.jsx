import { Specialists } from "../components/Shared";
import { care } from "../data/catalog";
const profiles = [
  null,
  {
    portrait: (
      <>
        <img
          src="/assets/profile-1.webp"
          alt="Illustrative portrait of Dr. Zoya Malik"
        />
      </>
    ),
    eyeline: <>Luma Dental</>,
    firstName: <>Dr. Zoya</>,
    lastName: <>Malik.</>,
    specialty: <>General dentistry</>,
    bio: (
      <>
        Dr. Zoya Malik starts with the everyday details, from a sensitive tooth
        to the last time a filling felt comfortable. She helps patients decide
        what to address first.
      </>
    ),
    qualification: <>BDS</>,
    focus: <>Checkups and repairs</>,
    options: <>7 treatments</>,
    booking: (
      <>
        <button className="pill primary" data-book="0" data-doc="1">
          <svg>
            <use href="#calendar" />
          </svg>
          Plan a visit
        </button>
      </>
    ),
  },
  {
    portrait: (
      <>
        <img
          src="/assets/profile-2.webp"
          alt="Illustrative portrait of Dr. Haris Noor"
        />
      </>
    ),
    eyeline: <>Luma Dental</>,
    firstName: <>Dr. Haris</>,
    lastName: <>Noor.</>,
    specialty: <>Cosmetic dentistry</>,
    bio: (
      <>
        Dr. Haris Noor works with patients on small changes to colour and shape.
        He uses shade comparisons to help people describe the result they have
        in mind.
      </>
    ),
    qualification: <>BDS</>,
    focus: <>Whitening and veneers</>,
    options: <>6 treatments</>,
    booking: (
      <>
        <button className="pill primary" data-book="0" data-doc="2">
          <svg>
            <use href="#calendar" />
          </svg>
          Plan a visit
        </button>
      </>
    ),
  },
  {
    portrait: (
      <>
        <img
          src="/assets/lead.webp"
          alt="Illustrative portrait of Dr. Hiba Rauf"
        />
      </>
    ),
    eyeline: <>Clinical director</>,
    firstName: <>Dr. Hiba</>,
    lastName: <>Rauf.</>,
    specialty: <>Restorative dentistry</>,
    bio: (
      <>
        Dr. Hiba Rauf leads the team at Luma. When a tooth needs repair, she
        starts by asking what feels different. She walks you through the
        options, what they cost and what can wait.
      </>
    ),
    qualification: <>BDS, MDS</>,
    focus: <>Crowns and bridges</>,
    options: <>7 treatments</>,
    booking: (
      <>
        <button className="pill primary" data-book="7" data-doc="3">
          <svg>
            <use href="#calendar" />
          </svg>
          Plan a visit
        </button>
      </>
    ),
  },
  {
    portrait: (
      <>
        <img
          src="/assets/profile-4.webp"
          alt="Illustrative portrait of Dr. Kamran Baig"
        />
      </>
    ),
    eyeline: <>Luma Dental</>,
    firstName: <>Dr. Kamran</>,
    lastName: <>Baig.</>,
    specialty: <>Oral surgery</>,
    bio: (
      <>
        Dr. Kamran Baig talks patients through their images and makes room for
        questions about extractions, implant planning and recovery.
      </>
    ),
    qualification: <>BDS, FCPS</>,
    focus: <>Implants and extractions</>,
    options: <>3 treatments</>,
    booking: (
      <>
        <button className="pill primary" data-book="6" data-doc="4">
          <svg>
            <use href="#calendar" />
          </svg>
          Plan a visit
        </button>
      </>
    ),
  },
  {
    portrait: (
      <>
        <img
          src="/assets/profile-5.webp"
          alt="Illustrative portrait of Dr. Sara Nadeem"
        />
      </>
    ),
    eyeline: <>Luma Dental</>,
    firstName: <>Dr. Sara</>,
    lastName: <>Nadeem.</>,
    specialty: <>Orthodontics</>,
    bio: (
      <>
        Dr. Sara Nadeem helps patients compare braces and aligners. She
        considers how each option would fit around meals, school, work and
        travel.
      </>
    ),
    qualification: <>BDS, MDS</>,
    focus: <>Braces and clear aligners</>,
    options: <>2 treatments</>,
    booking: (
      <>
        <button className="pill primary" data-book="10" data-doc="5">
          <svg>
            <use href="#calendar" />
          </svg>
          Plan a visit
        </button>
      </>
    ),
  },
  {
    portrait: (
      <>
        <img
          src="/assets/profile-6.webp"
          alt="Illustrative portrait of Dr. Daniyal Shah"
        />
      </>
    ),
    eyeline: <>Luma Dental</>,
    firstName: <>Dr. Daniyal</>,
    lastName: <>Shah.</>,
    specialty: <>Paediatric dentistry</>,
    bio: (
      <>
        Dr. Daniyal Shah gives children time to get comfortable in the chair. A
        first visit might start with trying out the mirror and practising a
        signal for a break.
      </>
    ),
    qualification: <>BDS, MDS</>,
    focus: <>Children’s visits</>,
    options: <>2 treatments</>,
    booking: (
      <>
        <button className="pill primary" data-book="14" data-doc="6">
          <svg>
            <use href="#calendar" />
          </svg>
          Plan a visit
        </button>
      </>
    ),
  },
];
export default function DentistProfile({ route }) {
  const profile = profiles[route.key];
  return (
    <>
      <section className="feature rise" aria-labelledby="about-title">
        <div className="portrait">
          <div className="photo">{profile.portrait}</div>
          <div className="sample">Fictional profile and sample credentials</div>
        </div>
        <div className="story">
          <div className="eyeline">{profile.eyeline}</div>
          <h1 id="about-title">
            {profile.firstName}
            <br />
            <em>{profile.lastName}</em>
          </h1>
          <p className="focusLine">{profile.specialty}</p>
          <p className="biography">{profile.bio}</p>
          <dl className="credentials">
            <div>
              <dt>Qualifications</dt>
              <dd>{profile.qualification}</dd>
            </div>
            <div>
              <dt>Clinical focus</dt>
              <dd>{profile.focus}</dd>
            </div>
            <div>
              <dt>Care options</dt>
              <dd>{profile.options}</dd>
            </div>
          </dl>
          <div className="pair">
            {profile.booking}
            <a className="moreLink" href="/team/">
              All dentists
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </section>
      <section className="studio">
        <div className="rise">
          <small className="label">Sample assignments</small>
          <h2>Areas of <em>care.</em></h2>
        </div>
        <div className="routes treatmentList">
          {care.map(
            (s, i) =>
              s.team.includes(route.key) && (
                <a key={i} href={"/treatments/" + s.slug + "/"}>
                  <img
                    className="careImage"
                    src={"/assets/care-" + i + ".webp"}
                    alt={s.name + " illustration"}
                    loading="lazy"
                  />
                  {s.name} ↗
                </a>
              ),
          )}
        </div>
      </section>
      <Specialists />
    </>
  );
}

