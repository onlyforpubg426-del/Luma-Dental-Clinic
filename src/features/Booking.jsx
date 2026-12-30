import Dialog from "../components/Dialog";
import {BranchTabs,useClinic} from "./Clinics";
import { useState, useRef, useEffect, useImperativeHandle } from "react";
import { care, profiles } from "../data/catalog";
export default function Booking({ ref }) {
  const {branch,clinic,slot,setSlot,service}=useClinic();
  const dialog = useRef(),
    heading = useRef(),
    reason = useRef();
  const [data, set] = useState({}),
    [summary, review] = useState(null);
  useImperativeHandle(ref, () => ({
    open(i, d) {
      const now = new Date();
      if(i==null||i==="")i=service;
      set({
        id: care[i]
          ? i
          : ({ "Checkup or cleaning": 0, "Teeth straightening": 10 }[i] ?? ""),
        doc: d || "",
        date: slot?.date||"",
        branch,
        time: "Morning",
        min: new Date(+now - now.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 10),
      });
      review(null);
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    },
  }));
  useEffect(() => {
    if (summary) heading.current.focus();
    else if (dialog.current.open) reason.current.focus();
  }, [summary]);
  function submit(e) {
    e.preventDefault();
    review(
      [
        "Luma "+clinic.name+" (sample)",
        care[data.id]?.name || "Help me decide",
        profiles[data.doc]?.[0] || "No preference",
        new Date(data.date + "T12:00").toLocaleDateString("en-GB", {
          dateStyle: "full",
        }),
        slot?.time||data.time,
      ],
    );
    dialog.current.scrollTop = 0;
  }
  return (
    <Dialog
      id="booking"
      aria-labelledby="booking-title"
      ref={dialog}
      onClose={() => {
        review(null);
        set({});
      }}
    >
      <button
        className="close"
        aria-label="Close booking preview"
        onClick={() => dialog.current.close()}
      >
        <svg>
          <use href="#close" />
        </svg>
      </button>
      <div className="kicker">
        <svg>
          <use href="#calendar" />
        </svg>
        Booking preview
      </div>
      <h2 id="booking-title">
        {summary ? "Review your visit" : "Plan your visit"}
      </h2>
      <p>
        This is a preview. No details are sent and no time is reserved.
      </p>
      <form autoComplete="off" onSubmit={submit} hidden={!!summary}>
        <BranchTabs label="Choose a clinic for this visit"/>
        <label>
          Reason for your visit
          <select
            ref={reason}
            name="reason"
            value={data.id ?? ""}
            onChange={(e) => set({ ...data, id: e.target.value, doc: "" })}
          >
            <option value="">Help me decide</option>
            {care.map((s, i) => (
              <option key={i} value={i}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Dentist preference
          <select
            name="dentist"
            value={data.doc || ""}
            onChange={(e) => set({ ...data, doc: e.target.value })}
          >
            <option value="">No preference</option>
            {[...(care[data.id]?.team || "")].map((i) => (
              <option key={i} value={i}>
                {profiles[i][0]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Preferred date
          <input
            type="date"
            name="date"
            required
            min={data.min}
            value={data.date || ""}
            onChange={(e) => {setSlot(null);set({ ...data, branch,date: e.target.value })}}
          />
        </label>
        {slot ? <p className="slotNotice">Sample time · {slot.time} <button className="text-link" type="button" onClick={()=>setSlot(null)}>Change</button></p> : <fieldset>
          <legend>Preferred time</legend>
          {["Morning", "Afternoon", "Either"].map((t) => (
            <label key={t}>
              <input
                type="radio"
                name="time"
                value={t}
                checked={(data.time || "Morning") === t}
                onChange={() => set({ ...data, time: t })}
              />
              <span>{t}</span>
            </label>
          ))}
        </fieldset>}
        <button className="pill primary">Review preferences</button>
      </form>
      <div className="review" hidden={!summary}>
        <h3 ref={heading} tabIndex="-1">
          Your appointment preferences
        </h3>
        <dl id="selection">
          {summary?.map((value, i) => (
            <div key={i}>
              <dt>{["Clinic", "Visit", "Dentist", "Date", "Time"][i]}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <button
          className="pill primary close-review"
          onClick={() => dialog.current.close()}
        >
          Finish preview
        </button>
        <button className="text-link edit" onClick={() => review(null)}>
          Edit preferences
        </button>
      </div>
    </Dialog>
  );
}
