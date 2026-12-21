import { useEffect, useRef, useState } from "react";
import { Symbols, Footer } from "./components/Shared";
import Header from "./components/Header";
import Detail from "./features/Detail";
import Booking from "./features/Booking";
import { mountEffects } from "./features/effects";
export default function App({ route, Page }) {
  const home = route.page === "Home",
    booking = useRef(),
    detail = useRef();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!home) return mountEffects(false);
  }, [home]);
  function click(e) {
    const more = e.target.closest("[data-detail]");
    if (more) detail.current.open(Number(more.dataset.detail));
    const b = e.target.closest("[data-book]");
    if (b) {
      document.querySelector("#treatment")?.close();
      booking.current.open(b.dataset.book, b.dataset.doc);
    }
    if (e.target.matches("dialog")) {
      const r = e.target.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        e.target.close();
    }
  }
  return (
    <div style={{ display: "contents" }} onClick={click}>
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
      <Booking ref={booking} />
    </div>
  );
}
