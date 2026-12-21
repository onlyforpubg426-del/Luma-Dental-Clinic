import { useEffect, useState } from "react";
import { care } from "../data/catalog";
import { Clinicians, Patients } from "../components/Shared";
export default function Team() {
  const [id, choose] = useState("");
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("service");
    if (care[id]?.slug) choose(id);
  }, []);
  const ids = care[id]?.team || "123456";
  return (
    <>
      <section className="studio">
        <div className="rise">
          <small className="label">
            One studio · Fictional profiles and credentials
          </small>
          <h1>
            Meet the <em>team.</em>
          </h1>
        </div>
        <div className="matchBar">
          <label htmlFor="byTreatment">Find a dentist by treatment</label>
          <select
            value={id}
            onChange={(e) => {
              const service = e.target.value;
              choose(service);
              history.replaceState(
                null,
                "",
                location.pathname + (service ? "?service=" + service : ""),
              );
            }}
            id="byTreatment"
          >
            <option value="">All treatments</option>
            <option value="0">Checkups</option>
            <option value="1">Cleaning</option>
            <option value="2">Fillings</option>
            <option value="3">Whitening</option>
            <option value="4">Veneers</option>
            <option value="5">Smile makeovers</option>
            <option value="6">Implants</option>
            <option value="7">Crowns</option>
            <option value="8">Bridges</option>
            <option value="9">Root canals</option>
            <option value="10">Braces</option>
            <option value="11">Clear aligners</option>
            <option value="12">Extractions</option>
            <option value="13">Wisdom teeth</option>
            <option value="14">Children’s dentistry</option>
            <option value="15">Preventive care</option>
          </select>
          <output id="teamCount">
            {ids.length} dentist{ids.length === 1 ? "" : "s"}
          </output>
        </div>
        <Clinicians ids={ids} />
      </section>
      <Patients />
    </>
  );
}
