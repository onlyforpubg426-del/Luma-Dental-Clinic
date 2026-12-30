import {createContext,useContext,useState,useEffect,useRef} from 'react';
import {care} from '../data/catalog';
import Current from "../components/Current";
import Dialog from "../components/Dialog";

export const clinics=[
 {name:"Harbour",address:"12 Harbour Walk",hours:"9 am – 6 pm",access:"Use the promenade entrance. The lift is beside reception.",color:"#0075ba",times:["09:30","11:00","14:30","16:00"],count:214,rating:"4.9"},
 {name:"Garden",address:"8 Garden Crescent",hours:"10 am – 7 pm",access:"Enter through the courtyard. The ramp starts by the fountain.",color:"#008378",times:["10:00","12:30","15:30","17:00"],count:157,rating:"4.8"},
 {name:"Parkside",address:"24 Linden Avenue",hours:"8 am – 5 pm",access:"Look for the corner entrance opposite the park. Parking is behind the building.",color:"#4559ac",times:["08:45","11:30","13:00","15:00"],count:119,rating:"4.9"}
];
const Visit=createContext(null);
export const useClinic=()=>useContext(Visit);
export function ClinicProvider({children}){
 const [branch,setBranch]=useState(0),[slot,setSlot]=useState(null),[service,setService]=useState(""),[message,setMessage]=useState(null);
 const dialog=useRef();
 function choose(id){
  if(id!==branch){setSlot(null);setBranch(id)}
 }
 function preview(title,body){setMessage({title,body});dialog.current.showModal();dialog.current.scrollTop=0}
 return <Visit.Provider value={{branch,choose,clinic:clinics[branch],slot,setSlot,service,setService,preview}}>
 {children}
 <Dialog className="infoSheet" ref={dialog} aria-labelledby="info-title">
 <button className="close" aria-label="Close preview" onClick={()=>dialog.current.close()}><svg><use href="#close"/></svg></button>
 <div className="eyeline">Luma Dental · Preview</div>
 <h2 id="info-title">{message?.title}</h2>
 {message?.body}
 <button className="pill primary" onClick={()=>dialog.current.close()}>Done</button>
 </Dialog>
 </Visit.Provider>
}
export function BranchTabs({label="Choose a sample clinic"}){
 const {branch,choose}=useClinic();
 return <div className="branchTabs" role="group" aria-label={label}>
 {clinics.map(({name},i)=><button type="button" key={name} aria-pressed={branch===i} onClick={()=>choose(i)}>{name}</button>)}
 </div>
}
export function Contacts({quote}){
 const {clinic,preview}=useClinic();
 const message=quote||"I’d like to ask about visiting the "+clinic.name+" clinic.";
 function draft(){
  preview(quote?"Quote request":"WhatsApp enquiry",<>
  <p>Sample message for Luma {clinic.name}</p>
  <blockquote>{message}</blockquote><p>Preview only. No clinic number is connected and nothing has been sent.</p>
  <Copy text={message}/></>)
 }
 if(quote)return <button type="button" className="requestQuote" onClick={draft}>Preview WhatsApp quote request ↗</button>;
 return <div className="contactLinks">
 <button type="button" onClick={()=>preview("Call Luma "+clinic.name,<><p>Sample reception hours · {clinic.hours}</p><p>This fictional branch has no live phone line. You can explore sample appointment times instead.</p></>)}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3H4a2 2 0 0 0-2 2C3 14 10 21 19 22a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z"/></svg>Call</button>
 <button type="button" onClick={draft}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 17A9 9 0 1 1 9 20l-6 1Z"/><path d="M8 12h.01M12 12h.01M16 12h.01" strokeWidth="2.3"/></svg>WhatsApp ↗</button></div>
}
function Copy({text}){
 const [status,set]=useState("Copy message");
 return <button type="button" className="moreLink" onClick={async()=>{try{await navigator.clipboard.writeText(text);set("Copied")}catch{set("Select the text above to copy")}}}>{status}</button>
}
function nextSlots(clinic){
 const now=new Date();
 return Array.from({length:8},(_,i)=>{
   const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1+Math.floor(i/4),12);
   const date=[day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
   return {date,label:day.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}),time:clinic.times[i%4]};
 });
}
export function Visits(){
 const {clinic,slot,setSlot,service}=useClinic();
 const [more,setMore]=useState(false),[slots,load]=useState([]);
 useEffect(()=>{load(nextSlots(clinic));setMore(false)},[clinic]);
 return <section className="visitPreview" id="appointments">
  <Current flip />
  <div className="visitLead"><span className="eyeline">Appointment preview</span><h2>Plan your <em>visit.</em></h2>
   <img className="visitMolar" loading="lazy" src="/assets/ice-molar-720.webp" crossOrigin="anonymous" width="104" height="112" alt="" />
  <p>Explore sample times at three fictional clinics. Your choices stay on this page. No appointment will be reserved.</p>
  <Contacts/>
  </div>
  <div className="visitFields">
  <BranchTabs label="Appointment branch"/>
  <div className="visitLine"><strong>{care[service]?.name||"Choose a time"}</strong><span>{clinic.hours}</span></div>
  <div className="slotGrid" role="group" aria-label="Sample times">
    {slots.slice(0,more?8:4).map(s=><button key={s.date+s.time} aria-pressed={slot?.date===s.date&&slot?.time===s.time} onClick={()=>setSlot(s)}>{s.label}<strong>{s.time}</strong></button>)}
  </div>
  <button className="moreLink" aria-expanded={more} onClick={()=>setMore(!more)}>{more?"Fewer times −":"More times +"}</button>
  <button className="pill primary" data-book={service}>Review {clinic.name} visit {slot?"· "+slot.time:""} ↗</button>
  </div>
 </section>
}
