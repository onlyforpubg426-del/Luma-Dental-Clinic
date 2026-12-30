import {ClinicProvider} from "./features/Clinics";
import { useEffect, useRef, useState } from "react";
import { Symbols, Footer } from "./components/Shared";
import Header from "./components/Header";
import Detail from "./features/Detail";
import Booking from "./features/Booking";
import Explorer from "./features/Explorer";
import { mountEffects } from "./features/effects";
export default function App({ route, Page }) {
  const home = route.page === "Home",
    booking = useRef(),
    detail = useRef();
  const [menu, setMenu] = useState(false);
  const explorer = useRef();
  useEffect(() => {
    if (!home) return mountEffects(false);
  }, [home]);
  function click(e) {
    const entry = e.target.closest("[data-explore]");
    if (entry) explorer.current.open(entry.dataset.explore);
    const more = e.target.closest("[data-detail]");
    if (more) detail.current.open(Number(more.dataset.detail));
    const b = e.target.closest("[data-book]");
    if (b) {
      document.querySelector("#treatment")?.close();
      booking.current.open(b.dataset.book, b.dataset.doc);
    }
  }
  return (
    <ClinicProvider><div style={{ display: "contents" }} onClick={click}>
      <Symbols />
      <a className="skip" inert={menu} href={home ? "#treatments" : "#content"}>
        Skip introduction
      </a>
      <div className="readingLine" aria-hidden="true" />
      <Header home={home} menu={menu} setMenu={setMenu} />
      <main id={home ? undefined : "content"} inert={menu}>
        <Page route={route} />
      </main>
      <Footer locationHome={home ? "#home" : "/"} menu={menu} />
      <Detail ref={detail} />
      <Explorer ref={explorer} />
      <Booking ref={booking} />
    </div></ClinicProvider>
  );
}
