import { Fragment } from "react";
import {Contacts} from "../features/Clinics";
import Current from "./Current";
import { profiles } from "../data/catalog";
export function Symbols() {
  return (
    <>
      <svg
        className="symbols"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <symbol id="calendar" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="16" rx="4" />
          <path d="M7.5 3v4m9-4v4M3 10h18m-13.5 4H8m4 0h.5m4 0h.5m-9.5 3H8m4 0h.5" />
        </symbol>
        <symbol id="up-right" viewBox="0 0 24 24">
          <path d="M5 19 19 5M5 5h14v14" />
        </symbol>
        <symbol id="down" viewBox="0 0 24 24">
          <path d="M12 3v18m-7-7 7 7 7-7" />
        </symbol>
        <symbol id="star" viewBox="0 0 48 48">
          <path
            fill="currentColor"
            stroke="none"
            d="M24 0C27 18 30 21 48 24 30 27 27 30 24 48 21 30 18 27 0 24 18 21 21 18 24 0Z"
          />
        </symbol>
        <symbol id="close" viewBox="0 0 24 24">
          <path d="m5 5 14 14M19 5 5 19" />
        </symbol>
      </svg>
    </>
  );
}
export function Footer({ locationHome, menu }) {
  return (
    <>
      <footer inert={menu} className="studioFooter">
        <div className="footGrid">
          <div className="signature">
            <a className="brand" href={locationHome}>
              <img src="/assets/luma.svg" alt="" />
              Luma Dental
            </a>
            <p>
              Little details. <em>Big smiles.</em>
            </p>
            <button className="pill" data-book="">
              <svg>
                <use href="#calendar" />
              </svg>
              Book a visit
            </button>
          </div>
          <details className="footerGroup" open>
            <summary>Our studio</summary>
            <a href="/team/">Meet the team</a>
            <a href="/smile-gallery/">Smile gallery</a>
            <a href="/visit/">Visit the clinic</a>
          </details>
          <details className="footerGroup" open>
            <summary>Patient care</summary>
            <a href="/treatments/">Treatments</a>
            <a href="/visit/first-visit/">First visit</a>
            <a href="/faq/">FAQs</a><a href="/#articles">Guides</a>
          </details>
          <a className="footPlan" href="/costs/">
            <img src="/assets/ice-molar-720.webp" crossOrigin="anonymous" loading="lazy" alt="" />
            <span>
              Explore the 3D
              <br />
              treatment planner
            </span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="socialBar"><Contacts/><div><span>Share Luma</span><a target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=https%3A%2F%2Fluma-dental-clinic-lemon.vercel.app%2F">WhatsApp ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fluma-dental-clinic-lemon.vercel.app%2F">Facebook ↗</a></div></div>
        <div className="wordmark rise" aria-hidden="true">
          Luma <em>Dental</em>
          <svg viewBox="0 0 230 38">
            <path d="M3 4 Q102 58 226 2" pathLength="1" />
          </svg>
        </div>
        <a href={locationHome==="#home"?"#appointments":"/#appointments"} className="floatVisit" aria-label="Preview appointment times"><svg aria-hidden="true"><use href="#calendar"/></svg></a>
        <a href="#home" className="backTop" aria-label="Back to top" hidden>
          <svg aria-hidden="true">
            <use href="#down" />
          </svg>
        </a>
        <div className="foot-bottom">
          <small>© 2026 Luma Dental</small>
          <a href="#home">Back to top ↑</a>
        </div>
        <div className="gumline" aria-hidden="true"><svg viewBox="0 0 1440 175" preserveAspectRatio="none"><path fill="#cceefe" d="M0 100 Q110 50 260 100 T530 98 T810 90 T1100 74 Q1210 125 1330 65 T1440 69V175H0Z"/><path fill="#80c9f3" d="M0 110 Q110 60 260 110 T530 108 T810 100 T1100 84 Q1210 135 1330 75 T1440 79V175H0Z"/><path fill="#1586ce" d="M0 130 Q110 80 260 130 T530 128 T810 120 T1100 104 Q1210 155 1330 95 T1440 99V175H0Z"/></svg><img src="/assets/ice-molar-720.webp" crossOrigin="anonymous" alt="" loading="lazy"/></div>
      </footer>
    </>
  );
}
const tiles = [
  null,
  <a className="profileTile" data-dentist="1" href="/team/1/">
    <div className="photoFrame">
      <img
        loading="lazy"
        src="/assets/profile-1.webp"
        alt="AI portrait of Dr. Zoya Malik"
      />
      <span>Sample profile</span>
    </div>
    <div className="bio">
      <span>General dentistry</span>
      <h3>
        Dr. Zoya Malik{" "}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </h3>
      <p>BDS   ·   Checkups and repairs</p>
    </div>
  </a>,
  <a className="profileTile" data-dentist="2" href="/team/2/">
    <div className="photoFrame">
      <img
        loading="lazy"
        src="/assets/profile-2.webp"
        alt="AI portrait of Dr. Haris Noor"
      />
      <span>Sample profile</span>
    </div>
    <div className="bio">
      <span>Cosmetic dentistry</span>
      <h3>
        Dr. Haris Noor{" "}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </h3>
      <p>BDS   ·   Whitening and veneers</p>
    </div>
  </a>,
  <a className="profileTile" data-dentist="3" href="/team/3/">
    <div className="photoFrame">
      <img
        loading="lazy"
        src="/assets/profile-3.webp"
        alt="AI portrait of Dr. Hiba Rauf"
      />
      <span>Sample profile</span>
    </div>
    <div className="bio">
      <span>Restorative dentistry</span>
      <h3>
        Dr. Hiba Rauf{" "}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </h3>
      <p>BDS, MDS   ·   Crowns and bridges</p>
    </div>
  </a>,
  <a className="profileTile" data-dentist="4" href="/team/4/">
    <div className="photoFrame">
      <img
        loading="lazy"
        src="/assets/profile-4.webp"
        alt="AI portrait of Dr. Kamran Baig"
      />
      <span>Sample profile</span>
    </div>
    <div className="bio">
      <span>Oral surgery</span>
      <h3>
        Dr. Kamran Baig{" "}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </h3>
      <p>BDS, FCPS   ·   Implants and extractions</p>
    </div>
  </a>,
  <a className="profileTile" data-dentist="5" href="/team/5/">
    <div className="photoFrame">
      <img
        loading="lazy"
        src="/assets/profile-5.webp"
        alt="AI portrait of Dr. Sara Nadeem"
      />
      <span>Sample profile</span>
    </div>
    <div className="bio">
      <span>Orthodontics</span>
      <h3>
        Dr. Sara Nadeem{" "}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </h3>
      <p>BDS, MDS   ·   Braces and clear aligners</p>
    </div>
  </a>,
  <a className="profileTile" data-dentist="6" href="/team/6/">
    <div className="photoFrame">
      <img
        loading="lazy"
        src="/assets/profile-6.webp"
        alt="AI portrait of Dr. Daniyal Shah"
      />
      <span>Sample profile</span>
    </div>
    <div className="bio">
      <span>Paediatric dentistry</span>
      <h3>
        Dr. Daniyal Shah{" "}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
      </h3>
      <p>BDS, MDS   ·   Children’s visits</p>
    </div>
  </a>,
];
export function Clinicians({ ids }) {
  return (
    <div className="grid clinicians">
      {[...ids].map((i) => (
        <Fragment key={i}>{tiles[i]}</Fragment>
      ))}
    </div>
  );
}
export function Patients() {
  return (
    <>
      <section
        className="patients editorial"
        id="patient-care"
        data-carousel=""
        aria-label="Care by patient need"
      >
        <div className="sectionRow rise">
          <div>
            <div className="eyeline">Who we care for</div>
            <h2>
              Care that <em>fits you.</em>
            </h2>
          </div>
          <div className="railControls">
            <button
              type="button"
              data-move="-1"
              aria-label="Previous patient need"
              disabled
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </button>
            <output aria-live="polite">01 / 07</output>
            <button
              type="button"
              className="rotation"
              aria-label="Pause automatic scrolling"
              hidden
            >
              <svg aria-hidden="true" viewBox="0 0 20 20">
                <path d="M7 5v10m6-10v10" />
                <path d="M6 4l9 6-9 6Z" />
              </svg>
            </button>
            <button type="button" data-move="1" aria-label="Next patient need">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <div
          className="track rise"
          tabIndex="0"
          aria-label="Explore care by need"
        >
          <a className="need" href="/treatments/childrens-dentistry/">
            <div className="orbit">
              <img src="/assets/needs-0.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">01</span>A child’s first visit
            </h3>
            <p>
              Let little ones explore the chair, meet their dentist and ask
              questions at their own pace.
            </p>
            <span className="moreLink">
              Children’s dentistry
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
          <a className="need" href="/team/1/">
            <div className="orbit">
              <img src="/assets/profile-1.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">02</span>Prefer a female dentist?
            </h3>
            <p>
              Get to know Dr. Zoya Malik and choose her for your checkup when
              you plan a visit.
            </p>
            <span className="moreLink">
              Meet Dr. Zoya
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
          <a className="need" href="/visit/first-visit/">
            <div className="orbit">
              <img src="/assets/needs-1.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">03</span>Nervous about a visit?
            </h3>
            <p>
              Agree on a signal to pause, ask for breaks and talk through each
              step before you begin.
            </p>
            <span className="moreLink">
              First visit guide
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
          <a className="need" href="/treatments/checkups/">
            <div className="orbit">
              <img src="/assets/needs-2.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">04</span>Returning after a break
            </h3>
            <p>
              Start with a conversation about what’s changed and what you’d like
              help with first.
            </p>
            <span className="moreLink">
              Explore checkups
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
          <a className="need" href="/treatments/clear-aligners/">
            <div className="orbit">
              <img src="/assets/needs-3.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">05</span>Thinking about aligners?
            </h3>
            <p>
              See what wearing removable trays could mean for meals, travel and
              your daily routine.
            </p>
            <span className="moreLink">
              Clear aligners
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
          <a className="need" href="/treatments/preventive-care/">
            <div className="orbit">
              <img src="/assets/needs-4.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">06</span>Care for the family
            </h3>
            <p>
              Build a simple routine for home and plan checkups around the needs
              of each family member.
            </p>
            <span className="moreLink">
              Preventive care
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
          <a className="need" href="/treatments/bridges/">
            <div className="orbit">
              <img src="/assets/needs-5.webp" alt="" loading="lazy" />
            </div>
            <h3>
              <span aria-hidden="true">07</span>Replacing a tooth
            </h3>
            <p>
              Explore how bridges work and prepare questions about support,
              materials and costs.
            </p>
            <span className="moreLink">
              Explore bridges
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
        </div>
        <Current flip />
      </section>
    </>
  );
}
export function Specialists() {
  return (
    <>
      <section
        className="specialists editorial"
        id="specialists"
        data-carousel=""
        aria-label="Dental team"
      >
        <div className="rise">
          <div className="eyeline">The team</div>
          <h2>
            Six dentists.
            <br />
            <em>One team.</em>
          </h2>
          <p>
            Find a dentist by the care you need, or let us match you when you
            book.
          </p>
          <div className="teamPicker" role="group" aria-label="Show a dentist">
            {[1,2,5,4,6,3].map(id => (
              <button key={id} data-show-dentist={id} aria-label={"Show " + profiles[id][0]} title={profiles[id][0]}>
                <img loading="lazy" src={"/assets/profile-" + id + ".webp"} alt=""/>
              </button>
            ))}
          </div>
          <a className="moreLink" href="/team/">
            Meet all six{" "}
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 12h17m-7-7 7 7-7 7" />
            </svg>
          </a>
          <div className="railControls">
            <button
              type="button"
              data-move="-1"
              aria-label="Previous dentist"
              disabled
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </button>
            <output aria-live="polite">01 / 06</output>
            <button type="button" data-move="1" aria-label="Next dentist">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <div
          className="track rise"
          tabIndex="0"
          aria-label="Sample dentist profiles"
        >
          <a className="profileTile" data-dentist="1" href="/team/1/">
            <div className="photoFrame">
              <img
                loading="lazy"
                src="/assets/profile-1.webp"
                alt="AI portrait of Dr. Zoya Malik"
              />
              <span>Sample profile</span>
            </div>
            <div className="bio">
              <span>General dentistry</span>
              <h3>
                Dr. Zoya Malik{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </h3>
              <p>BDS   ·   Checkups and repairs</p>
            </div>
          </a>
          <a className="profileTile" data-dentist="2" href="/team/2/">
            <div className="photoFrame">
              <img
                loading="lazy"
                src="/assets/profile-2.webp"
                alt="AI portrait of Dr. Haris Noor"
              />
              <span>Sample profile</span>
            </div>
            <div className="bio">
              <span>Cosmetic dentistry</span>
              <h3>
                Dr. Haris Noor{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </h3>
              <p>BDS   ·   Whitening and veneers</p>
            </div>
          </a>
          <a className="profileTile" data-dentist="5" href="/team/5/">
            <div className="photoFrame">
              <img
                loading="lazy"
                src="/assets/profile-5.webp"
                alt="AI portrait of Dr. Sara Nadeem"
              />
              <span>Sample profile</span>
            </div>
            <div className="bio">
              <span>Orthodontics</span>
              <h3>
                Dr. Sara Nadeem{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </h3>
              <p>BDS, MDS   ·   Braces and clear aligners</p>
            </div>
          </a>
          <a className="profileTile" data-dentist="4" href="/team/4/">
            <div className="photoFrame">
              <img
                loading="lazy"
                src="/assets/profile-4.webp"
                alt="AI portrait of Dr. Kamran Baig"
              />
              <span>Sample profile</span>
            </div>
            <div className="bio">
              <span>Oral surgery</span>
              <h3>
                Dr. Kamran Baig{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </h3>
              <p>BDS, FCPS   ·   Implants and extractions</p>
            </div>
          </a>
          <a className="profileTile" data-dentist="6" href="/team/6/">
            <div className="photoFrame">
              <img
                loading="lazy"
                src="/assets/profile-6.webp"
                alt="AI portrait of Dr. Daniyal Shah"
              />
              <span>Sample profile</span>
            </div>
            <div className="bio">
              <span>Paediatric dentistry</span>
              <h3>
                Dr. Daniyal Shah{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </h3>
              <p>BDS, MDS   ·   Children’s visits</p>
            </div>
          </a>
          <a className="profileTile" data-dentist="3" href="/team/3/">
            <div className="photoFrame">
              <img
                loading="lazy"
                src="/assets/profile-3.webp"
                alt="AI portrait of Dr. Hiba Rauf"
              />
              <span>Sample profile</span>
            </div>
            <div className="bio">
              <span>Restorative dentistry</span>
              <h3>
                Dr. Hiba Rauf{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M3 12h17m-7-7 7 7-7 7" />
                </svg>
              </h3>
              <p>BDS, MDS   ·   Crowns and bridges</p>
            </div>
          </a>
        </div>
      </section>
    </>
  );
}


