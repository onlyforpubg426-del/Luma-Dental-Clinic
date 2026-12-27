import {Fragment} from "react";
import {clinics,BranchTabs,Contacts,useClinic} from "./Clinics";
import Illustration from "./ClinicIllustration";
const legs=["2.4 km","3.1 km"];
export default function Journey(){
 const {branch,choose,clinic}=useClinic();
 return <>
 <section className="journey" id="clinics" aria-labelledby="journey-title">
 <div className="tour">
  <div className="tourTop">
   <div className="tourTitle"><div className="eyeline">Sample locations</div><h2 id="journey-title">Our three clinics, <em>find yours.</em></h2>
    <p>Scroll to visit each one. Pick the clinic that suits you best.</p>
   </div>
   <span className="tourIndex" aria-hidden="true"><b>01</b> / 03</span>
   <div className="tourRoute">
    <div className="tourNav">{clinics.map((c,i)=><Fragment key={c.name}>
     {i>0&&<span className="tourLeg">{legs[i-1]}</span>}
     <button type="button" aria-controls={"moment-"+i}><i aria-hidden="true"/>{c.name}</button>
    </Fragment>)}<span className="tourMarker" aria-hidden="true"/></div>
    <small>Sample distances</small>
    <a href="#directions">Skip to map ↓</a>
   </div>
  </div>
  <div className="tourWindow"><div className="tourTrack">
   {clinics.map((c,i)=><article id={"moment-"+i} key={c.name} style={{"--branch":c.color}}>
    <Illustration index={i}/>
    <div className="tourInfo">
     <span className="tourNumber" aria-hidden="true">0{i+1}</span>
     <h3>Luma {c.name}</h3>
     <p className="tourRating">★ {c.rating} <span>· {c.count} sample reviews</span></p>
     <p className="tourAddress">{c.address}</p>
     <p className="tourAccess">{c.hours}<span> · {c.access}</span></p>
     <div className="tourActions">
      <button type="button" className="tourBook" data-book="" onClick={()=>choose(i)}>Preview visit</button>
      <a href="#directions" onClick={()=>choose(i)}>Directions</a>
      <a href="/visit/first-visit/">First visit</a>
     </div>
    </div>
   </article>)}
  </div></div>
 </div>
 </section>
 <section id="directions" className="directions">
 <div><div className="eyeline">Illustrative map</div><h2>Find your <em>clinic.</em></h2>
 <BranchTabs label="Map location"/>
 <div key={branch} className="directionsInfo"><h3>{clinic.address}</h3><p>{clinic.hours} · Sample hours</p><p>{clinic.access}</p></div>
 <Contacts/><small>Fictional locations for this preview. Please do not use for travel.</small></div>
 <div className="sampleMap" style={{"--branch":clinic.color}}>
 <svg viewBox="0 0 600 360" preserveAspectRatio="none" aria-hidden="true">
  <path fill="#cdebdc" d="M0 0H220L180 140L0 175ZM380 360L520 225L600 250V360Z"/>
  <path stroke="#b0dff5" strokeWidth="72" d="M-40 240Q200 180 202 393"/>
  <g stroke="white" strokeWidth="9"><path d="M65 0L200 232M85 330L640 80M-20 172L250 100L565 390M250 0L400 360M283 380L570 -15M0 46L340 90L620 320M435 0L420 360"/></g>
  <path d="M108 210Q205 115 310 117T489 193" stroke="var(--branch)" strokeWidth="3" strokeDasharray="6 8"/>
  <g className="mapSignal" transform={["translate(108 210)","translate(310 117)","translate(489 193)"][branch]} key={branch}>
    <circle r="58" fill="var(--branch)" opacity=".1"/>
    <circle r="38" stroke="var(--branch)" strokeWidth="1.5" opacity=".4"/>
  </g>
 </svg>
 {clinics.map((c,i)=><button type="button" key={c.name} aria-pressed={branch===i} onClick={()=>choose(i)} style={{left:[18,52,81][i]+"%",top:[58,32,54][i]+"%"}}>{c.name}</button>)}
 </div>
 </section>
 </>
}



