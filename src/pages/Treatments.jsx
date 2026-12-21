import { useState, useEffect } from "react";
export default function Treatments() {
  const [id, set] = useState("");
  useEffect(() => {
    const g = new URLSearchParams(location.search).get("group");
    if (/^[0-5]$/.test(g)) set(g);
  }, []);
  function choose(e) {
    const v = e.target.value;
    set(v);
    history.replaceState(
      null,
      "",
      location.pathname + (v ? "?group=" + v : ""),
    );
  }
  return (
    <>
      <section className="studio">
        <div className="rise">
          <small className="label">Six areas of care</small>
          <h1>
            Find your <em>care.</em>
          </h1>
        </div>
        <div className="filters">
          <label>
            What brings you in?{" "}
            <select value={id} onChange={choose} id="concern">
              <option value="">All treatments</option>
              <option value="0">Routine care</option>
              <option value="1">Change my smile</option>
              <option value="2">Repair or replace a tooth</option>
              <option value="3">Straighten teeth</option>
              <option value="4">Discuss removal</option>
              <option value="5">Family care</option>
            </select>
          </label>
          <button className="pill primary" data-book="">
            I’m unsure ↗
          </button>
        </div>
        <div className="grid directory">
          <div
            className="category"
            hidden={id !== "" && id !== "0"}
            id="group-0"
          >
            <div className="object" style={{ backgroundPosition: "0% 0%" }} />
            <div>
              <small className="label">01</small>
              <h3>General dentistry</h3>
              <a href="/treatments/checkups/">
                <img
                  className="careImage"
                  src="/assets/care-0.webp"
                  alt="Checkups illustration"
                />
                Checkups ↗
              </a>
              <a href="/treatments/cleaning/">
                <img
                  className="careImage"
                  src="/assets/care-1.webp"
                  alt="Cleaning illustration"
                />
                Cleaning ↗
              </a>
              <a href="/treatments/fillings/">
                <img
                  className="careImage"
                  src="/assets/care-2.webp"
                  alt="Fillings illustration"
                />
                Fillings ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "1"}
            id="group-1"
          >
            <div className="object" style={{ backgroundPosition: "50% 0%" }} />
            <div>
              <small className="label">02</small>
              <h3>Cosmetic dentistry</h3>
              <a href="/treatments/whitening/">
                <img
                  className="careImage"
                  src="/assets/care-3.webp"
                  alt="Whitening illustration"
                />
                Whitening ↗
              </a>
              <a href="/treatments/veneers/">
                <img
                  className="careImage"
                  src="/assets/care-4.webp"
                  alt="Veneers illustration"
                />
                Veneers ↗
              </a>
              <a href="/treatments/smile-makeovers/">
                <img
                  className="careImage"
                  src="/assets/care-5.webp"
                  alt="Smile makeovers illustration"
                />
                Smile makeovers ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "2"}
            id="group-2"
          >
            <div className="object" style={{ backgroundPosition: "100% 0%" }} />
            <div>
              <small className="label">03</small>
              <h3>Restorative dentistry</h3>
              <a href="/treatments/implants/">
                <img
                  className="careImage"
                  src="/assets/care-6.webp"
                  alt="Implants illustration"
                />
                Implants ↗
              </a>
              <a href="/treatments/crowns/">
                <img
                  className="careImage"
                  src="/assets/care-7.webp"
                  alt="Crowns illustration"
                />
                Crowns ↗
              </a>
              <a href="/treatments/bridges/">
                <img
                  className="careImage"
                  src="/assets/care-8.webp"
                  alt="Bridges illustration"
                />
                Bridges ↗
              </a>
              <a href="/treatments/root-canals/">
                <img
                  className="careImage"
                  src="/assets/care-9.webp"
                  alt="Root canals illustration"
                />
                Root canals ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "3"}
            id="group-3"
          >
            <div className="object" style={{ backgroundPosition: "0% 100%" }} />
            <div>
              <small className="label">04</small>
              <h3>Orthodontics</h3>
              <a href="/treatments/braces/">
                <img
                  className="careImage"
                  src="/assets/care-10.webp"
                  alt="Braces illustration"
                />
                Braces ↗
              </a>
              <a href="/treatments/clear-aligners/">
                <img
                  className="careImage"
                  src="/assets/care-11.webp"
                  alt="Clear aligners illustration"
                />
                Clear aligners ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "4"}
            id="group-4"
          >
            <div
              className="object"
              style={{ backgroundPosition: "50% 100%" }}
            />
            <div>
              <small className="label">05</small>
              <h3>Oral surgery</h3>
              <a href="/treatments/extractions/">
                <img
                  className="careImage"
                  src="/assets/care-12.webp"
                  alt="Extractions illustration"
                />
                Extractions ↗
              </a>
              <a href="/treatments/wisdom-teeth/">
                <img
                  className="careImage"
                  src="/assets/care-13.webp"
                  alt="Wisdom teeth illustration"
                />
                Wisdom teeth ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "5"}
            id="group-5"
          >
            <div
              className="object"
              style={{ backgroundPosition: "100% 100%" }}
            />
            <div>
              <small className="label">06</small>
              <h3>Family dentistry</h3>
              <a href="/treatments/childrens-dentistry/">
                <img
                  className="careImage"
                  src="/assets/care-14.webp"
                  alt="Children’s dentistry illustration"
                />
                Children’s dentistry ↗
              </a>
              <a href="/treatments/preventive-care/">
                <img
                  className="careImage"
                  src="/assets/care-15.webp"
                  alt="Preventive care illustration"
                />
                Preventive care ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
