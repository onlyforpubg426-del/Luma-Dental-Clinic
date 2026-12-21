import { Suspense, useEffect, useRef, useState } from "react";
import Finder from "../features/Finder";
import Journey from "../features/Journey";
import { Specialists, Patients } from "../components/Shared";
import TreatmentPlanner from "../features/TreatmentPlanner";
import Gallery from "../features/Gallery";
import { lifecycle } from "../features/lifecycle";
import { heroEffects } from "../features/hero";
import { mountEffects } from "../features/effects";
export function Hero() {
  useEffect(() => {
    const scope = lifecycle();
    heroEffects(scope);
    performance.mark("hero-ready");
    return scope.dispose;
  }, []);
  return (
    <>
      <section className="hero" id="home" aria-labelledby="headline">
        <div className="scene">
          <video
            aria-hidden="true"
            muted
            loop
            playsInline
            preload="none"
            poster="/assets/detail.jpg"
            src="/assets/detail.mp4"
          />
          <div className="spot enamel">
            <button
              aria-label="Explore cosmetic dentistry"
              aria-expanded="false"
              aria-controls="enamel-info"
            />
            <a id="enamel-info" href="#care-1">
              <strong>Cosmetic dentistry</strong>
              <span>Explore whitening and bonding</span>
            </a>
          </div>
          <div className="spot root">
            <button
              aria-label="Explore restorative dentistry"
              aria-expanded="false"
              aria-controls="root-info"
            />
            <a id="root-info" href="#care-2">
              <strong>Restorative dentistry</strong>
              <span>Explore fillings and crowns</span>
            </a>
          </div>
        </div>
        <div className="copy">
          <div className="heroLabel">
            <svg aria-hidden="true">
              <use href="#star" />
            </svg>{" "}
            Family &amp; cosmetic dentistry
          </div>
          <h1 id="headline">
            <span>
              <span>Little details.</span>
            </span>{" "}
            <span>
              <em>Big smiles.</em>
            </span>
          </h1>
          <svg className="smile-line" aria-hidden="true" viewBox="0 0 215 31">
            <path d="M2 4 Q101 51 212 2" pathLength="1" />
          </svg>
          <p>Gentle dentistry, from everyday checkups to your dream smile.</p>
          <div className="heroLinks">
            <a className="pill primary" href="#treatments">
              Explore treatments{" "}
              <svg aria-hidden="true">
                <use href="#down" />
              </svg>
            </a>
            <a href="/costs/">View costs ↗</a>
          </div>
        </div>
        <svg
          width="0"
          height="0"
          style={{ position: "absolute" }}
          aria-hidden="true"
        >
          <defs>
            <g id="booking-lettering">
              <text>
                <textPath href="#booking-orbit" textLength="388">
                  BOOK AN APPOINTMENT • BOOK AN APPOINTMENT •{" "}
                </textPath>
              </text>
            </g>
          </defs>
        </svg>
        <button className="book" data-book="" aria-label="Book an appointment">
          <svg className="ring" viewBox="0 0 160 160" aria-hidden="true">
            <defs>
              <path
                id="booking-orbit"
                d="M80 80m-62 0a62 62 0 1 1 124 0a62 62 0 1 1 -124 0"
              />
            </defs>
            <use href="#booking-lettering" />
          </svg>
          <svg className="date-icon" aria-hidden="true">
            <use href="#calendar" />
          </svg>
        </button>
        <a href="#treatments" className="scroll">
          <svg aria-hidden="true">
            <use href="#down" />
          </svg>
          Scroll to explore
        </a>
        <button className="player stopped" aria-label="Play background video">
          <svg className="progress" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="22" pathLength="100" />
          </svg>
          <svg viewBox="0 0 24 24" className="pause">
            <path d="M8.5 6v12m7-12v12" />
          </svg>
          <svg viewBox="0 0 24 24" className="play">
            <path d="M7 4.5v15l12-7.5Z" />
          </svg>
        </button>
      </section>
    </>
  );
}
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
          <dl className="credentials">
            <div>
              <dt>Qualifications</dt>
              <dd>BDS, MDS</dd>
            </div>
            <div>
              <dt>Clinical focus</dt>
              <dd>Crowns and bridges</dd>
            </div>
            <div>
              <dt>Care options</dt>
              <dd>7 treatments</dd>
            </div>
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
      </section>
    </>
  );
}
export function Ribbon() {
  return (
    <>
      <div className="ribbon">
        <button aria-label="Pause moving text" className="tickerControl">
          Ⅱ
        </button>
        <div>
          {[0, 1, 2, 3].map((n) => (
            <span className="ribbonRun" key={n} aria-hidden={n > 0}>
              {[
                ["/visit/first-visit/", "First visit"],
                ["/team/", "Meet the team"],
                ["/smile-gallery/", "Smile gallery"],
                ["/costs/", "Treatment costs"],
              ].map(([href, label]) => (
                <a href={href} key={href} tabIndex={n ? -1 : 0}>
                  {label}
                  <svg aria-hidden="true">
                    <use href="#star" />
                  </svg>
                </a>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
export function PlannerSection({ planner, returnToFinder }) {
  return (
    <>
      <section className="studio" id="planner" tabIndex="-1">
        <div className="rise">
          <small className="label">Interactive planner</small>
          <h2>
            Plan your <em>treatment.</em>
          </h2>
        </div>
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
export function Voices() {
  const [all, expand] = useState(false);
  return (
    <>
      <section
        className={"editorial voices" + (all ? " allVoices" : "")}
        id="patient-voices"
        data-carousel=""
        aria-label="Illustrative reviews"
      >
        <div className="voiceIntro rise">
          <h2>
            Patient <em>voices.</em>
          </h2>
          <p>Sample reviews. All names and stories are fictional.</p>
          <button
            className="moreLink"
            aria-expanded={all}
            aria-controls="reviews"
            onClick={() => expand(!all)}
          >
            {all ? "Back to carousel −" : "View all stories +"}
          </button>
        </div>
        <div
          id="reviews"
          className="track rise"
          tabIndex="0"
          aria-label="Read sample reviews"
        >
          <figure className="quote">
            <blockquote>
              “I hadn’t seen a dentist in years. The first thing Zoya asked was
              what had kept me away. That made it much easier to talk.”
            </blockquote>
            <figcaption>
              <b>Sana K.</b>   /   Checkup
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “We agreed I’d raise my hand if I needed a break. When I did, we
              stopped straight away.”
            </blockquote>
            <figcaption>
              <b>Bilal A.</b>   /   First visit
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “My son got to count my teeth with the little mirror before he let
              anyone count his. He still talks about it.”
            </blockquote>
            <figcaption>
              <b>Mariam S.</b>   /   Children’s care
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “I wanted to know how trays would work on a long shift. We planned
              around my actual lunch breaks.”
            </blockquote>
            <figcaption>
              <b>Amna T.</b>   /   Clear aligners
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “I brought an old photo to show what I liked about my smile. We
              spent most of the visit talking about what I wanted to keep.”
            </blockquote>
            <figcaption>
              <b>Ali H.</b>   /   Veneers
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “The written estimate separated the cost of the crown from the
              work underneath. I could go home and read it properly.”
            </blockquote>
            <figcaption>
              <b>Farah R.</b>   /   Crown
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “I always tense up during a clean. Knowing which side was next and
              how long it would take helped me relax.”
            </blockquote>
            <figcaption>
              <b>Noor Z.</b>   /   Cleaning
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “I had a page of questions about braces and playing sports. Sara
              drew a little sketch to explain how the guard fits.”
            </blockquote>
            <figcaption>
              <b>Hamza D.</b>   /   Braces
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “Seeing the visits marked out on paper helped me work out when I
              could travel for work.”
            </blockquote>
            <figcaption>
              <b>Taha M.</b>   /   Implant consultation
            </figcaption>
          </figure>
          <figure className="quote">
            <blockquote>
              “My daughter was shy about asking questions. Her dentist gave her
              a minute and let her do the talking.”
            </blockquote>
            <figcaption>
              <b>Nadia B.</b>   /   Family care
            </figcaption>
          </figure>
        </div>
        <div className="railControls">
          <button
            type="button"
            data-move="-1"
            aria-label="Previous review"
            disabled
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 12h17m-7-7 7 7-7 7" />
            </svg>
          </button>
          <output aria-live="polite">01 / 10</output>
          <button type="button" data-move="1" aria-label="Next review">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 12h17m-7-7 7 7-7 7" />
            </svg>
          </button>
        </div>
      </section>
    </>
  );
}
export function FaqSection() {
  return (
    <>
      <section id="faq" className="faq pad" aria-labelledby="faq-title">
        <div data-in="">
          <div className="eyeline">FAQs</div>
          <h2 id="faq-title">
            Before <em>your visit.</em>
          </h2>
          <a className="guide-row" href="/visit/first-visit/">
            <span className="reader" aria-hidden="true">
              <img loading="lazy" src="/assets/editorial.webp" alt="" />
            </span>
            <span>
              New to Luma?<b>Read the first visit guide ↗</b>
            </span>
          </a>
        </div>
        <div data-in="">
          <details>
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
          <details>
            <summary>What if I feel nervous about the dentist?</summary>
            <div>
              <p>
                Tell us at the start of your visit. We can agree on a hand
                signal for a pause, take breaks and explain each step before we
                begin.
              </p>
            </div>
          </details>
          <details>
            <summary>How much will my treatment cost?</summary>
            <div>
              <p>
                Fees depend on the treatment and the amount of work involved.
                We’ll go through the options and give you an estimate before you
                decide. <a href="/costs/">Explore sample costs ↗</a>
              </p>
            </div>
          </details>
          <details>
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
export function Closing() {
  return (
    <>
      <section className="end pad" aria-labelledby="cta">
        <img
          src="/assets/friends.webp"
          alt=""
          width="1942"
          height="809"
          loading="lazy"
        />
        <div data-in="">
          <h2 id="cta">
            Let’s see
            <br />
            <em>that smile.</em>
          </h2>
          <button className="pill primary" data-book="">
            Book an appointment{" "}
            <svg aria-hidden="true">
              <use href="#up-right" />
            </svg>
          </button>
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
      <Ribbon />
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
      <Voices />
      <PlannerSection planner={planner} returnToFinder={returnToFinder} />
      <FaqSection />
      <Closing />
    </>
  );
}
