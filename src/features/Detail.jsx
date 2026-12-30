import { useRef, useImperativeHandle, useState } from "react";
import { groups } from "../data/catalog";
import { information } from "../data/information";
import Dialog from "../components/Dialog";
export default function Detail({ ref }) {
  const dialog = useRef();
  const [index, select] = useState(null);
  useImperativeHandle(ref, () => ({
    open(i) {
      select(i);
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    },
  }));
  return (
    <Dialog ref={dialog} id="treatment" aria-labelledby="detail-title">
      <button
        className="close"
        aria-label="Close treatment details"
        onClick={() => dialog.current.close()}
      >
        <svg>
          <use href="#close" />
        </svg>
      </button>
      <div className={"detail-art tile art-" + index} aria-hidden="true" />
      <div className="detail-copy">
        <h2 id="detail-title">{groups[index]}</h2>
        <div className="options">
          {information[index]?.flatMap(([label, text]) => [
            <h3 key={label}>{label}</h3>,
            <p key={text}>{text}</p>,
          ])}
        </div>
        <a
          className="directoryLink"
          href={index === null ? undefined : "/treatments/?group=" + index}
        >
          Explore treatments ↗
        </a>
        <button className="pill primary" data-book={[0, 3, 7, 11][index] ?? ""}>
          <svg>
            <use href="#calendar" />
          </svg>
          Book an appointment
        </button>
      </div>
    </Dialog>
  );
}
