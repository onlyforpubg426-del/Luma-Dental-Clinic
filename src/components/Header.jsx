import { useEffect, useState, useRef } from "react";
import { care, groups } from "../data/catalog";
const mobileNav = "(max-width: 980px)";
const links = [
  ["treatments", "Treatments"],
  ["team", "Our team"],
  ["smile-gallery", "Smile gallery"],
  ["costs", "Costs"],
  ["visit", "Visit"],
  ["faq", "FAQs"],
];
export default function Header({ home, menu, setMenu }) {
  const [catalog, show] = useState(false),
    [compact, setCompact] = useState(false),
    [scroll, setScroll] = useState(false);
  const navRef = useRef(),
    search = useRef(),
    trigger = useRef(),
    toggle = useRef();
  function highlight(item) {
    const nav = navRef.current,
      more = trigger.current;
    if (matchMedia(mobileNav).matches) return;
    if (item === more || item?.closest?.("#catalog"))
      item = nav.firstElementChild;
    if (!item || item.parentElement !== nav || item.tagName !== "A")
      item =
        more.getAttribute("aria-expanded") === "true"
          ? nav.firstElementChild
          : nav.querySelector(":scope > a[aria-current]");
    if (!item?.offsetWidth) item = null;
    // Place the first highlight immediately. Only travel between visible links.
    nav.toggleAttribute(
      "data-tracking",
      !!item && nav.style.getPropertyValue("--lens") === "1",
    );
    if (item) {
      nav.style.setProperty("--lens-x", item.offsetLeft + "px");
      nav.style.setProperty(
        "--lens-w",
        item.offsetWidth +
          (item === nav.firstElementChild ? more.offsetWidth : 0) +
          "px",
      );
    }
    nav.style.setProperty("--lens", item ? 1 : 0);
  }
  useEffect(() => {
    const events = new AbortController(),
      opt = { signal: events.signal };
    const nav = navRef.current;
    for (const a of nav.querySelectorAll(":scope > a"))
      if (!a.hash && location.pathname.startsWith(a.pathname))
        a.setAttribute(
          "aria-current",
          a.pathname === location.pathname ? "page" : "true",
        );
    for (const link of nav.querySelectorAll("#catalog details a"))
      if (link.pathname === location.pathname)
        link.setAttribute("aria-current", "page");
    const resize = new ResizeObserver(() => highlight(document.activeElement));
    resize.observe(nav);
    const update = () => setScroll(scrollY > 40);
    update();
    window.addEventListener("scroll", update, { ...opt, passive: true });
    function close() {
      setMenu(false);
      show(false);
    }
    const screen = matchMedia(mobileNav);
    setCompact(screen.matches);
    screen.addEventListener(
      "change",
      (event) => {
        const focused = document.activeElement;
        setCompact(event.matches);
        close();
        if (event.matches && nav.contains(focused)) toggle.current.focus();
        else if (
          !event.matches &&
          (focused === toggle.current || focused?.closest("#catalog"))
        )
          trigger.current.focus();
      },
      opt,
    );
    document.addEventListener(
      "click",
      (e) => {
        if (
          !e.target.closest(".menu,.catalogToggle,.catalog") ||
          e.target.closest(".catalog a")
        )
          close();
      },
      opt,
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (
          (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === "k" &&
          !document.querySelector("dialog[open]")
        ) {
          e.preventDefault();
          search.current.focus({ preventScroll: true });
          search.current.click();
        }
        if (e.key !== "Escape") return;
        if (trigger.current.getAttribute("aria-expanded") === "true") {
          show(false);
          trigger.current.focus();
        } else if (toggle.current.getAttribute("aria-expanded") === "true") {
          close();
          toggle.current.focus();
        }
      },
      opt,
    );
    return () => {
      events.abort();
      resize.disconnect();
    };
  }, [setMenu]);
  useEffect(() => {
    if (menu) {
      navRef.current.scrollTop = 0;
      navRef.current.firstElementChild.focus({ preventScroll: true });
    }
  }, [menu]);
  useEffect(() => {
    if (catalog) {
      const panel = navRef.current.querySelector("#catalog");
      const button = trigger.current;
      panel.scrollTop = 0;
      if (!menu && button.offsetParent)
        panel.style.setProperty(
          "--origin",
          button.offsetLeft +
            button.offsetWidth / 2 -
            (button.offsetParent.offsetWidth - panel.offsetWidth) / 2 +
            "px",
        );
      for (const el of navRef.current.querySelectorAll("details")) {
        el.open = !menu || !!el.querySelector("[aria-current]");
        el.querySelector("summary").tabIndex = menu ? 0 : -1;
      }
    }
    highlight(document.activeElement);
  }, [catalog, menu]);
  return (
    <>
      {home && <div id="home" />}
      <header
        className={
          (!home || scroll ? "scrolled" : "") + (menu ? " expanded" : "")
        }
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            show(false);
        }}
      >
        <a
          className="brand"
          href={home ? "#home" : "/"}
          aria-label="Luma Dental home"
        >
          <img src="/assets/luma.svg" alt="" />
          Luma Dental
        </a>
        <nav
          ref={navRef}
          id="navigation"
          aria-label="Main"
          inert={compact && !menu}
          onPointerOver={(e) => highlight(e.target.closest("a, button"))}
          onFocus={(e) => highlight(e.target)}
          onPointerLeave={() => highlight(document.activeElement)}
          onBlur={(e) => highlight(e.relatedTarget)}
        >
          <a href="/treatments/">Treatments</a>
          <button
            ref={trigger}
            className="catalogToggle"
            aria-controls="catalog"
            aria-label="Browse treatment groups"
            aria-expanded={catalog}
            onClick={() => show(!catalog)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 8 5 5 5-5" />
            </svg>
          </button>
          <div
            className="catalog"
            id="catalog"
            hidden={!catalog}
            inert={!catalog}
          >
            {groups.map((g, i) => (
              <details key={g}>
                <summary>{g}</summary>
                {care
                  .filter((s) => s.g === i)
                  .map((s) => (
                    <a key={s.slug} href={"/treatments/" + s.slug + "/"}>
                      {s.name}
                    </a>
                  ))}
              </details>
            ))}
            <a href="/treatments/">All treatments ↗</a>
          </div>
          <a href="/#clinics">Clinics</a>
          {links.slice(1).map(([slug, label]) => (
            <a
              className={slug === "visit" ? "extraLink" : undefined}
              href={"/" + slug + "/"}
              key={slug}
            >
              {label}
            </a>
          ))}
          <a className="extraLink" href="/#articles">
            Guides
          </a>
        </nav>
        <div className="navTools">
          <button
            ref={search}
            className="openExplorer"
            data-explore=""
            aria-label="Search and compare treatments"
            title="Search and compare treatments (Ctrl K)"
            aria-keyshortcuts="Control+k Meta+k"
            aria-haspopup="dialog"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="10.5" cy="10.5" r="7.5" />
              <path d="m16 16 5 5" />
            </svg>
          </button>
          <button
            className="pill glass"
            data-book=""
            title="Pick a clinic and preview times"
          >
            Book a visit{" "}
            <svg aria-hidden="true">
              <use href="#up-right" />
            </svg>
          </button>
          <button
            ref={toggle}
            className="menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="navigation"
            onClick={() => {
              setMenu(!menu);
              show(false);
            }}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
    </>
  );
}
