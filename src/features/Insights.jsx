import {useEffect,useState,useRef} from "react";
import {clinics,useClinic} from "./Clinics";
import {care} from "../data/catalog";
import Current from "../components/Current";
import { reducedMotion } from "./motionPolicy";
import TreatmentArt from "../components/TreatmentArt";

export function Counter({value}){
 const el=useRef();
 useEffect(()=>{
   const reduced = reducedMotion();
   if (reduced.matches) return;
   const node=el.current;
   let frame;
   const obs=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)return;
    obs.disconnect();
    const start=performance.now();
    function animate(t){
      const r=Math.min(1,Math.max(0,(t-start)/2050));
      node.textContent=String(Math.round(value*(1-(1-r)**3)));
      if(r<1)frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
   });
   function finish() {
     obs.disconnect();
     cancelAnimationFrame(frame);
     node.textContent = String(value);
   }
   reduced.addEventListener("change", finish, { once: true });
   obs.observe(node);
   return () => {
     reduced.removeEventListener("change", finish);
     obs.disconnect();
     cancelAnimationFrame(frame);
   };
 },[value]);
 return <span ref={el}>{value}</span>
}
export function Reviews({stories}){
 const {branch,choose,preview}=useClinic();
 const [paused,pause]=useState(false),[all,expand]=useState(false);
 const rows=[stories.slice(0,5),stories.slice(5)];
 function showBranch(i){
   choose(i);
   preview(clinics[i].name+" reviews",<><p>Illustrative reviews · {clinics[i].rating} out of 5</p>
   {stories.filter((_,index)=>index%3===i).map(([name,service,story])=><blockquote key={name}>{story}<strong>{name} · {service}</strong></blockquote>)}
   <p>All names, ratings and reviews are fictional.</p></>);
 }
 return <section id="patient-voices" className="feedback" aria-label="Sample reviews">
  <Current />
  <div className="reviewOverview rise"><div><div className="eyeline">Sample reviews</div><h2>Patient <em>voices.</em></h2>
  <p><strong><Counter value={clinics.reduce((n,c)=>n+c.count,0)}/></strong> sample reviews across three clinics</p></div>
  <div className="ratings">{clinics.map((c,i)=><button key={c.name} title={"Read sample reviews for "+c.name} aria-current={i===branch?"true":undefined} onClick={()=>showBranch(i)}>
   <strong>{c.name} ↗</strong><span>{c.rating} <span className="stars" aria-label="out of five">★★★★★</span></span>
   <span><Counter value={c.count}/> reviews</span>
  </button>)}</div></div>
  <div className="reviewTools"><span>Fictional patient stories and ratings</span>
   {!all&&<button type="button" className="motionButton" onClick={()=>pause(!paused)}>{paused?"Play reviews":"Pause reviews"}</button>}
   <button type="button" aria-controls="reviews" aria-expanded={all} onClick={()=>expand(!all)}>{all?"Show fewer stories −":"View all stories +"}</button>
  </div>
  <div id="reviews" tabIndex={0} aria-label="Sample patient stories" role="region" className={"reviewWalls"+(all?" readAll":"")+(paused?" stopped":"")}>
  {rows.map((row,r)=><div className="reviewBelt" key={r}>{[0,1].map(copy=><div className="reviewSet" key={copy} aria-hidden={copy?true:undefined}>
   {row.map(([name,service,story],i)=><figure key={name}>
    <div><span className="stars" aria-label="5 stars">★★★★★</span><span>{service}</span></div>
    <blockquote>{story}</blockquote>
    <figcaption><b>{name[0]}</b>{name}<span>{clinics[(5*r+i)%3].name}</span></figcaption>
   </figure>)}
  </div>)}</div>)}
  </div>
 </section>
}
export function Guides(){
 const {preview}=useClinic();
 return <>
 <aside className="benefit"><TreatmentArt id={0} /><div><div className="eyeline">Sample offer</div><h3>First visit consultation <em>included with a checkup</em></h3></div><button className="pill" onClick={()=>preview("First visit offer",<><p>This example combines the consultation and checkup at all three sample clinics. It excludes separate procedures.</p><p>Illustration only. This offer cannot be redeemed and does not change estimates.</p></>)}>View details ↗</button></aside>
 </>
}
export function Articles(){
 return <section id="articles" className="advice"><div className="eyeline">From Luma</div><h2>Patient <em>guides.</em></h2>
 <div className="readingList">
 {[
  ["First visit","What to bring to your first appointment","editorial","/visit/first-visit/"],
  ["Cost guide","How a treatment estimate adds up","care-6","/costs/"],
  ["Patient guide","A closer look at clear aligners","care-11","/treatments/"+care[11].slug+"/"]
 ].map(([category,title,art,href])=><a key={href} href={href}><div className="guideArt"><img loading="lazy" src={"/assets/"+art+".webp"} alt=""/><svg aria-hidden="true"><use href="#up-right"/></svg></div><div><span>{category}</span><h3>{title}</h3></div></a>)}
 </div>
 </section>
}

