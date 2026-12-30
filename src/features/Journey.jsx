import {clinics,Contacts,useClinic} from "./Clinics";
import Illustration from "./ClinicIllustration";
export default function Journey(){
 const {branch,choose,clinic}=useClinic();
 function chooseRow(event,i){
   const row=event.currentTarget.closest(".clinicRow");
   choose(i);
   // Collapsing an earlier location can move the chosen row above the header.
   requestAnimationFrame(()=>{
     if(row.isConnected && row.getBoundingClientRect().top < document.querySelector("header").getBoundingClientRect().bottom){
       row.scrollIntoView({block:"start",behavior:"instant"});
     }
   });
 }
 return <>
 <section className="journey" id="clinics" aria-labelledby="journey-title">
 <div className="tour">
  <div className="tourTop"><div><div className="eyeline">Sample locations</div><h2 id="journey-title">Our three <em>clinics.</em></h2></div>
   <span className="tourIndex">01 / 03</span><a href="#directions">Skip to map ↓</a>
  </div>
  <div className="tourNav">{clinics.map((c,i)=><button key={c.name} type="button" aria-controls={"moment-"+i} onClick={()=>choose(i)}><span>0{i+1}</span> {c.name}</button>)}</div>
  <div className="tourWindow"><div className="tourTrack">
   {clinics.map((c,i)=><article id={"moment-"+i} key={c.name} style={{"--branch":c.color}}>
    <Illustration index={i}/>
    <div><small>0{i+1} / 03 · Sample branch</small><h3>Luma {c.name}</h3>
    <p>{c.address} · {c.hours}</p>
    <a className="branchAction" href="#directions" onClick={()=>choose(i)}>{branch===i?"View selected clinic":"Choose this clinic"} ↘</a>
    </div>
   </article>)}
  </div></div>
  <a className="tourGuide" href="/visit/first-visit/">First visit guide ↗</a>
 </div>
 </section>
 <section id="directions" className="directions">
 <div><div className="eyeline">Illustrative map</div><h2>Find your <em>clinic.</em></h2>
 <div className="clinicStack">
  {clinics.map((item,i)=>(
    <div className="clinicRow" key={item.name} style={{"--branch":item.color}}>
      <h3>
        <button type="button" aria-expanded={branch===i} aria-disabled={branch===i}
          aria-controls={"location-"+i} onClick={event=>chooseRow(event,i)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>{item.name}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </h3>
      <div hidden={branch!==i} id={"location-"+i} className="directionsInfo">
        <strong>{item.address}</strong>
        <p>{item.hours} · Sample hours</p>
        <p>{item.access}</p>
        {branch===i && <Contacts/>}
      </div>
    </div>
  ))}
 </div>
 </div>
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
 <small>Fictional locations for this preview. Please do not use for travel.</small>
 </section>
 </>
}



