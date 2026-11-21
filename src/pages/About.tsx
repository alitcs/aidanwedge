import Header, { Star } from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import { site, homePhotos } from "../data/content";

export default function About() {
  return (
    <div className="about-page light-page">
      <Seo title="About" />
      <Header theme="light" />
      <main id="main">
        <div className="about-heading">
          <span className="eyebrow">A little about the person looking up</span>
          <h1>
            Curiosity.
            <br />
            Without a ceiling.
          </h1>
          <Star />
        </div>
        <section className="about-content">
          <div className="about-side">
            <span className="eyebrow">Aidan Wedge</span>
            <p>
              Writer.
              <br />
              Director.
              <br />
              Filmmaker.
            </p>
            <img
              className="about-portrait"
              src={site.portrait}
              alt="Aidan Wedge"
              loading="lazy"
            />
          </div>
          <div className="about-bio">
            {site.bio.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
            {site.quote && <blockquote>{site.quote}</blockquote>}
          </div>
        </section>
        <section
          className="about-fragments"
          aria-label="Photographs from the original archive"
        >
          <span className="eyebrow">From the archive</span>
          <div>
            {homePhotos.map((photo, i) => (
              <a
                href={photo.sourceUrl}
                target="_blank"
                rel="noreferrer"
                key={photo.src}
                aria-label={`Open archive photograph ${i + 1}`}
              >
                <img
                  src={photo.src}
                  alt={`Photograph ${i + 1} from Aidan’s original homepage`}
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        </section>
        <section className="about-contact" id="contact">
          <span className="eyebrow">For a new idea, or just a hello</span>
          <h2>
            There’s always
            <br />
            room for a story.
          </h2>
          <a className="text-link" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          <a
            className="text-link"
            href={site.instagram}
            target="_blank"
            rel="noreferrer"
          >
            Find me on Instagram
          </a>
        </section>
      </main>
      <Footer light />
    </div>
  );
}
