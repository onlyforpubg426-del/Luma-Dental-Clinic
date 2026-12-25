import TreatmentArt from "../components/TreatmentArt";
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
            <TreatmentArt className="object" id={0}/>
            <div>
              <small className="label">01</small>
              <h3>General dentistry</h3>
              <a href="/treatments/checkups/">
                <TreatmentArt className="careImage" id={0}/>
                Checkups ↗
              </a>
              <a href="/treatments/cleaning/">
                <TreatmentArt className="careImage" id={1}/>
                Cleaning ↗
              </a>
              <a href="/treatments/fillings/">
                <TreatmentArt className="careImage" id={2}/>
                Fillings ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "1"}
            id="group-1"
          >
            <TreatmentArt className="object" id={3}/>
            <div>
              <small className="label">02</small>
              <h3>Cosmetic dentistry</h3>
              <a href="/treatments/whitening/">
                <TreatmentArt className="careImage" id={3}/>
                Whitening ↗
              </a>
              <a href="/treatments/veneers/">
                <TreatmentArt className="careImage" id={4}/>
                Veneers ↗
              </a>
              <a href="/treatments/smile-makeovers/">
                <TreatmentArt className="careImage" id={5}/>
                Smile makeovers ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "2"}
            id="group-2"
          >
            <TreatmentArt className="object" id={6}/>
            <div>
              <small className="label">03</small>
              <h3>Restorative dentistry</h3>
              <a href="/treatments/implants/">
                <TreatmentArt className="careImage" id={6}/>
                Implants ↗
              </a>
              <a href="/treatments/crowns/">
                <TreatmentArt className="careImage" id={7}/>
                Crowns ↗
              </a>
              <a href="/treatments/bridges/">
                <TreatmentArt className="careImage" id={8}/>
                Bridges ↗
              </a>
              <a href="/treatments/root-canals/">
                <TreatmentArt className="careImage" id={9}/>
                Root canals ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "3"}
            id="group-3"
          >
            <TreatmentArt className="object" id={10}/>
            <div>
              <small className="label">04</small>
              <h3>Orthodontics</h3>
              <a href="/treatments/braces/">
                <TreatmentArt className="careImage" id={10}/>
                Braces ↗
              </a>
              <a href="/treatments/clear-aligners/">
                <TreatmentArt className="careImage" id={11}/>
                Clear aligners ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "4"}
            id="group-4"
          >
            <TreatmentArt className="object" id={12}/>
            <div>
              <small className="label">05</small>
              <h3>Oral surgery</h3>
              <a href="/treatments/extractions/">
                <TreatmentArt className="careImage" id={12}/>
                Extractions ↗
              </a>
              <a href="/treatments/wisdom-teeth/">
                <TreatmentArt className="careImage" id={13}/>
                Wisdom teeth ↗
              </a>
            </div>
          </div>
          <div
            className="category"
            hidden={id !== "" && id !== "5"}
            id="group-5"
          >
            <TreatmentArt className="object" id={14}/>
            <div>
              <small className="label">06</small>
              <h3>Family dentistry</h3>
              <a href="/treatments/childrens-dentistry/">
                <TreatmentArt className="careImage" id={14}/>
                Children’s dentistry ↗
              </a>
              <a href="/treatments/preventive-care/">
                <TreatmentArt className="careImage" id={15}/>
                Preventive care ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}


