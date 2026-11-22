import { Link } from "react-router-dom";
import { site } from "../data/content";
import { MoonMark } from "./Header";

export default function Footer({ light = false }: { light?: boolean }) {
  return (
    <footer className={`site-footer ${light ? "footer-light" : ""}`}>
      <div className="footer-top">
        <span className="eyebrow">The next story starts somewhere.</span>
        <a className="footer-contact" href={`mailto:${site.email}`}>
          Let’s talk.
        </a>
        <a className="text-link footer-email" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </div>
      <div className="footer-bottom">
        <Link to="/" className="footer-name">
          <MoonMark />
          Aidan Wedge
        </Link>
        <span>Still on the way.</span>
        <div>
          <a href={site.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href={site.substack} target="_blank" rel="noreferrer">
            Substack
          </a>
          <a href={site.youtube} target="_blank" rel="noreferrer">
            YouTube
          </a>
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              })
            }
          >
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
