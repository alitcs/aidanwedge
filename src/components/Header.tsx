import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { site } from "../data/content";

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M4.2 19.8 19.8 4.2"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function MoonMark() {
  return (
    <svg
      className="moon-mark"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.2 14.4A8.6 8.6 0 0 1 9.6 3.8a8.6 8.6 0 1 0 10.6 10.6Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Header({
  theme = "sky",
}: {
  theme?: "sky" | "light" | "dark";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menuOpen]);

  return (
    <header
      className={`site-header theme-${theme} ${menuOpen ? "menu-open" : ""}`}
    >
      <Link className="wordmark" to="/" aria-label="Aidan Wedge, home">
        <MoonMark />
        <span>Aidan Wedge</span>
      </Link>
      <span className="header-note">
        An ongoing ascent.
        <br />
        Toward what comes next.
      </span>
      <nav className="desktop-nav" aria-label="Main navigation">
        <NavLink to="/index">
          Work{" "}
          <span className="index-grid" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </NavLink>
        <NavLink to="/about">About</NavLink>
        <a href={`mailto:${site.email}`}>
          Contact <span className="contact-dot" aria-hidden="true" />
        </a>
      </nav>
      <button
        className="menu-toggle"
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "Close" : "Menu"}
        <span className={menuOpen ? "menu-lines open" : "menu-lines"}>
          <i />
          <i />
        </span>
      </button>
      {menuOpen && (
        <nav
          id="mobile-menu"
          className="mobile-menu"
          aria-label="Mobile navigation"
        >
          <Link to="/">The ascent</Link>
          <Link to="/index">All work</Link>
          <Link to="/about">About Aidan</Link>
          <a href={`mailto:${site.email}`}>Get in touch</a>
          <span>Films, words & the space between.</span>
        </nav>
      )}
    </header>
  );
}
