import { Suspense, useEffect, useRef, useState } from "react";
import Finder from "../features/Finder";
import Journey from "../features/Journey";
import { Specialists, Patients } from "../components/Shared";
import TreatmentPlanner, { PlannerHeading } from "../features/TreatmentPlanner";
import Gallery from "../features/Gallery";
import Hero from "../features/Molar";
import {Reviews, Articles, Guides} from "../features/Insights";
import {Visits} from "../features/Clinics";
import {mountEffects} from "../features/effects";
import Current from "../components/Current";
import { care, profiles } from "../data/catalog";
export function Director() {
  return (
    <>
      <section
        className="feature about pad"
        id="about"
        aria-labelledby="about-title"
      >
        <div className="portrait">
          <div className="photo">
            <img
              fetchPriority="low"
              src="/assets/lead.webp"
              alt="Illustrative portrait of Dr. Hiba Rauf"
              loading="lazy"
            />
          </div>
          <a className="portraitBadge" href="/treatments/?group=2">
            <img src="/assets/ice-molar-720.webp" crossOrigin="anonymous" alt="" loading="lazy" />
            <span>Explore<strong>Restorative care ↗</strong></span>
          </a>
          <div className="sample">Fictional profile and sample credentials</div>
        </div>
        <div className="story">
          <div className="eyeline">Clinical director</div>
          <h2 id="about-title">
            <span>Meet Dr.</span> <em>Hiba Rauf.</em>
          </h2>
          <p className="focusLine">Restorative dentistry</p>
          <p className="biography">
            Dr. Hiba Rauf leads the team at Luma. When a tooth needs repair, she
            starts by asking what feels different. She walks you through the
            options, what they cost and what can wait.
          </p>
          <dl className="credentials" aria-label="Qualifications and practice">
            <div><dt>BDS</dt><dd>Dental surgery</dd></div>
            <div><dt>MDS</dt><dd>Restorative dentistry</dd></div>
            <div><dt>{profiles.filter(Boolean).length}</dt><dd>Dentists on the team</dd></div>
            <div><dt>{care.filter(item => item.team.includes("3")).length}</dt><dd>Treatments offered</dd></div>
          </dl>
          <dl className="directorDetails" aria-label="Treatment areas">
            {[
              ["Clinical focus", "Crowns and bridges", "M4 18h16l2-13-6 6-4-8-4 8-6-6Z M5 21h14"],
              ["Repairs", "Fillings", "M12 3v18M3 12h18M6 6l12 12M6 18 18 6"],
              ["Replacement", "Implants", "M5 3h14v6H5z M9 9l2 12h2l2-12M8 14l8-2M9 18l6-2"],
              ["Cosmetic care", "Whitening, veneers and smile makeovers", "M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM19 2v6m-3-3h6"],
            ].map(([label, value, path]) => (
              <div key={label}>
                <dt><svg aria-hidden="true" viewBox="0 0 24 24"><path d={path} /></svg>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="pair">
            <button className="pill primary" data-book="7" data-doc="3">
              <svg>
                <use href="#calendar" />
              </svg>
              Plan a visit
            </button>
            <a className="moreLink" href="/team/3/">
              View full profile
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
        <Current />
      </section>
    </>
  );
}
export function PlannerSection({ planner, returnToFinder }) {
  return (
    <>
      <section className="studio" id="planner" tabIndex="-1">
        <PlannerHeading />
        <TreatmentPlanner ref={planner} />
        <button className="returnToFinder" onClick={returnToFinder}>
          ↑ Back to treatment finder
        </button>
      </section>
    </>
  );
}
export function GallerySection() {
  return (
    <>
      <section id="smiles" tabIndex="-1" className="studio">
        <div className="rise">
          <small className="label">AI images · Fictional stories</small>
          <h2>
            Smile <em>gallery.</em>
          </h2>
        </div>
        <Gallery />
        <p className="caseNotice">
          AI-generated images and fictional stories. These examples do not show
          Luma patients or predict individual results.
        </p>
      </section>
    </>
  );
}
const stories=[["Sana K.","Checkup","“I hadn’t seen a dentist in years. The first thing Zoya asked was what had kept me away. That made it much easier to talk.”"],["Bilal A.","First visit","“We agreed I’d raise my hand if I needed a break. When I did, we stopped straight away.”"],["Mariam S.","Children’s care","“My son got to count my teeth with the little mirror before he let anyone count his. He still talks about it.”"],["Amna T.","Clear aligners","“I wanted to know how trays would work on a long shift. We planned around my actual lunch breaks.”"],["Ali H.","Veneers","“I brought an old photo to show what I liked about my smile. We spent most of the visit talking about what I wanted to keep.”"],["Farah R.","Crown","“The written estimate separated the cost of the crown from the work underneath. I could go home and read it properly.”"],["Noor Z.","Cleaning","“I always tense up during a clean. Knowing which side was next and how long it would take helped me relax.”"],["Hamza D.","Braces","“I had a page of questions about braces and playing sports. Sara drew a little sketch to explain how the guard fits.”"],["Taha M.","Implant consultation","“Seeing the visits marked out on paper helped me work out when I could travel for work.”"],["Nadia B.","Family care","“My daughter was shy about asking questions. Her dentist gave her a minute and let her do the talking.”"]];
export function FaqSection() {
 const [active,setActive]=useState(0);
  return (
    <>
      <section id="faq" className="faq pad" aria-labelledby="faq-title">
        <div data-in="">
          <div className="eyeline">FAQs</div>
          <h2 id="faq-title">
            Before <em>your visit.</em>
          </h2>
          <div className="questionProgress"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22"/><circle cx="25" cy="25" r="22" pathLength="100" strokeDasharray="100" strokeDashoffset={75-active*25}/></svg> {active < 0 ? "4 questions" : "Question " + (active + 1) + " of 4"}</div>
          <a className="guide-row" href="/visit/first-visit/">
            <span className="reader" aria-hidden="true">
              <img loading="lazy" src="/assets/editorial.webp" alt="" />
            </span>
            <span>
              New to Luma?<b>Read the first visit guide ↗</b>
            </span>
          </a>
        </div>
        <div data-in="" onToggleCapture={e => setActive([...e.currentTarget.children].findIndex(item => item.open))}>
          <details open name="faq-home">
            <summary>What should I bring to my first visit?</summary>
            <div>
              <p>
                Bring a list of any medicines you take, your questions, and any
                recent dental records you already have. If you’re coming in to
                discuss your smile, a photo can help explain what you have in
                mind.
              </p>
            </div>
          </details>
          <details name="faq-home">
            <summary>What if I feel nervous about the dentist?</summary>
            <div>
              <p>
                Tell us at the start of your visit. We can agree on a hand
                signal for a pause, take breaks and explain each step before we
                begin.
              </p>
            </div>
          </details>
          <details name="faq-home">
            <summary>How much will my treatment cost?</summary>
            <div>
              <p>
                Fees depend on the treatment and the amount of work involved.
                We’ll go through the options and give you an estimate before you
                decide. <a href="/costs/">Explore sample costs ↗</a>
              </p>
            </div>
          </details>
          <details name="faq-home">
            <summary>Which appointment should I choose?</summary>
            <div>
              <p>
                If you’re unsure, choose “Help me decide” when you book. You can
                start with a conversation about what’s bothering you or what
                you’d like to change.{" "}
                <a href="/treatments/">Browse treatments ↗</a>
              </p>
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}>
        <HomeSections />
      </Suspense>
    </>
  );
}

function HomeSections() {
  useEffect(() => mountEffects(true), []);
  const planner = useRef(),
    source = useRef();
  function returnToFinder() {
    const tab = document.querySelector('.finderTabs [aria-selected="true"]');
    const target = source.current?.offsetWidth ? source.current : tab;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center" });
  }
  return (
    <>

      <Finder
        onPlan={(id, button) => {
          source.current = button;
          planner.current.plan(id);
        }}
      />
      <div className="directorWrap">
        <Director />
      </div>
      <Specialists />
      <Patients />
      <Journey />
      <GallerySection />
      <Reviews stories={stories}/>
      <PlannerSection planner={planner} returnToFinder={returnToFinder} />
      <Guides/><FaqSection />
      <Articles/><Visits/>
    </>
  );
}

