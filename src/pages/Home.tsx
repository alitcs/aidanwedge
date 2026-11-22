import { useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Play, Plus } from "lucide-react";
import Header, { Star } from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import { useSmoothScroll } from "../components/MotionProvider";
import { getProject, projects } from "../data/content";
import type { Project } from "../data/content";

function SkyMarker({
  slug,
  className,
  label,
}: {
  slug: string;
  className: string;
  label: string;
}) {
  const project = getProject(slug);
  const [active, setActive] = useState(false);
  if (!project) return null;
  return (
    <Link
      to={`/project/${slug}`}
      className={`sky-marker ${className}`}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <span className="marker-point">
        <span />
      </span>
      <span className="marker-stem" />
      <span className="marker-copy">
        <span className="marker-label">{label}</span>
        <span className="marker-title">
          {project.title}
          <Plus size={14} strokeWidth={1.2} />
        </span>
      </span>
      {project.cover && (
        <span
          className={`marker-preview ${active ? "is-active" : ""}`}
          aria-hidden="true"
        >
          <img src={project.cover} alt="" />
          <span>{project.category}</span>
        </span>
      )}
    </Link>
  );
}

function WorkImage({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  return (
    <Link
      className={`work-image ${className}`}
      to={`/project/${project.slug}`}
      aria-label={`Explore ${project.title}`}
    >
      {project.cover && (
        <img
          src={project.cover}
          alt={`Still from ${project.title}`}
          loading="lazy"
        />
      )}
      <span className="image-veil" />
      <span className="image-action">
        <Play size={15} fill="currentColor" strokeWidth={1} />
        <span>Explore the work</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const smoothScroll = useSmoothScroll();

  function lookAhead(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const target = document.getElementById("horizon");
    if (!target) return;
    event.preventDefault();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focusHorizon = () =>
      document
        .getElementById("horizon-heading")
        ?.focus({ preventScroll: true });
    history.replaceState(history.state, "", "#horizon");
    if (smoothScroll?.current && !reduced) {
      smoothScroll.current.scrollTo(target, {
        duration: 1.7,
        onComplete: focusHorizon,
      });
    } else {
      target.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
      focusHorizon();
    }
  }
  const film = getProject("death-of-the-western-icon");
  const micros = getProject("micros");
  const scripture = getProject("scripture");
  const essays = projects
    .filter(
      (p) => p.parent === "scripture" || (p.type === "essay" && !p.parent),
    )
    .slice(0, 3);
  const microFilm = projects.find((p) => p.parent === "micros" && p.cover);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".hero-title .word-inner", {
          yPercent: 112,
          rotate: 2,
          stagger: 0.1,
          duration: 1.65,
          ease: "power4.out",
          delay: 0.12,
        });
        gsap.from(".hero-kicker, .hero-intro, .hero-scroll, .hero-index", {
          opacity: 0,
          y: 14,
          duration: 1.1,
          stagger: 0.08,
          delay: 0.6,
          ease: "power3.out",
        });
        gsap.from(".sky-marker", {
          opacity: 0,
          duration: 1.2,
          stagger: 0.13,
          delay: 1,
        });
        gsap.from(".moon-visual", {
          opacity: 0,
          scale: 0.92,
          duration: 2.2,
          delay: 0.1,
          ease: "power3.out",
        });
        gsap.to(".moon-destination", {
          yPercent: -18,
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });
        gsap.fromTo(
          ".horizon-moon",
          { yPercent: 10, scale: 0.94 },
          {
            yPercent: -8,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: ".horizon",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5,
            },
          },
        );
        gsap.to(".sky-photo", {
          scale: 1.09,
          yPercent: -4,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.5,
          },
        });
        gsap.to(".sky-wash", {
          opacity: 0.57,
          ease: "none",
          scrollTrigger: {
            trigger: ".journey",
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });
        gsap.to(".hero-title", {
          yPercent: -18,
          opacity: 0.1,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".chapter").forEach((chapter) => {
          gsap.from(chapter.querySelectorAll(".reveal-line"), {
            yPercent: 105,
            rotate: 1,
            duration: 1.35,
            stagger: 0.08,
            ease: "power4.out",
            scrollTrigger: { trigger: chapter, start: "top 78%" },
          });
          const picture = chapter.querySelector(".work-image");
          if (picture) {
            gsap.from(picture, {
              clipPath: "inset(14% 0% 14% 0%)",
              duration: 1.5,
              ease: "power3.inOut",
              scrollTrigger: { trigger: picture, start: "top 88%" },
            });
            gsap.fromTo(
              picture.querySelector("img"),
              { yPercent: -6, scale: 1.14 },
              {
                yPercent: 6,
                scale: 1.14,
                ease: "none",
                scrollTrigger: {
                  trigger: chapter,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1,
                },
              },
            );
          }
        });
        gsap.to(".journey-path-highlight", {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".journey",
            start: "top 60%",
            end: "bottom 55%",
            scrub: 0.8,
          },
        });
      }, root);
      return () => ctx.revert();
    });
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => {
      clearTimeout(refresh);
      mm.revert();
    };
  }, []);

  return (
    <div className="home-page" ref={root}>
      <Seo />
      <div className="sky-backdrop" aria-hidden="true">
        <picture>
          <source
            media="(max-width: 760px)"
            srcSet="/media/sky-horizon-mobile.webp"
          />
          <img
            className="sky-photo"
            src="/media/sky-horizon.webp"
            alt=""
            fetchPriority="high"
          />
        </picture>
        <div className="cloud-drift" />
        <div className="sky-wash" />
        <div className="sky-grain" />
      </div>
      <Header />
      <main id="main">
        <section
          className="hero"
          aria-label="The creative journey of Aidan Wedge"
        >
          <div className="hero-heading">
            <p className="hero-kicker eyebrow">
              Films, words & the space between
            </p>
            <h1 className="hero-title">
              <span className="word-mask">
                <span className="word-inner">Aidan</span>
              </span>
              <span className="word-mask">
                <span className="word-inner">
                  Wedge<span className="title-period">.</span>
                </span>
              </span>
            </h1>
            <p className="hero-intro">
              The work so far.
              <br />A future still unfolding.
            </p>
          </div>
          <a
            className="moon-destination"
            href="#horizon"
            onClick={lookAhead}
            aria-label="The moon represents the future. Look toward the horizon."
          >
            <span className="moon-visual">
              <img
                className="moon-photo"
                src="/media/moon-future.webp"
                alt=""
                fetchPriority="high"
                width="1024"
                height="1024"
              />
            </span>
            <span className="moon-caption">
              <span className="eyebrow">The future</span>
              <span>Still unwritten.</span>
            </span>
          </a>
          <div
            className="sky-projects"
            aria-label="Explore featured collections"
          >
            <SkyMarker
              slug="death-of-the-western-icon"
              className="marker-film"
              label="A film by Aidan Wedge"
            />
            <SkyMarker
              slug="micros"
              className="marker-micros"
              label="Small films, open worlds"
            />
            <SkyMarker
              slug="scripture"
              className="marker-scripture"
              label="Thoughts in writing"
            />
          </div>
          <a href="#journey" className="hero-scroll">
            <span className="scroll-line" />
            <span>Follow the journey</span>
            <span className="scroll-small">Scroll to explore</span>
          </a>
          <Link to="/index" className="hero-index">
            <span className="index-grid" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            View work index
          </Link>
        </section>

        <div className="journey" id="journey">
          <div className="journey-intro">
            <Star />
            <p>
              Different forms.
              <br />
              The same curiosity.
            </p>
            <span className="eyebrow">Selected work</span>
          </div>
          <svg
            className="journey-path"
            viewBox="0 0 1440 2400"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="vapor">
                <feGaussianBlur stdDeviation="2" />
              </filter>
            </defs>
            <path
              d="M750 0 C760 310 1230 180 1110 480 S360 600 540 1050 S1160 1240 1020 1650 S660 2070 720 2400"
              stroke="white"
              strokeWidth="9"
              opacity=".14"
              filter="url(#vapor)"
            />
            <path
              d="M750 0 C760 310 1230 180 1110 480 S360 600 540 1050 S1160 1240 1020 1650 S660 2070 720 2400"
              stroke="white"
              strokeWidth="1"
              opacity=".2"
            />
            <path
              className="journey-path-highlight"
              d="M750 0 C760 310 1230 180 1110 480 S360 600 540 1050 S1160 1240 1020 1650 S660 2070 720 2400"
              stroke="white"
              strokeWidth="1.5"
              opacity=".7"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
            />
          </svg>
          {film && (
            <section className="chapter chapter-film">
              <div className="chapter-copy">
                <p className="eyebrow chapter-category">
                  <Star className="tiny-star" /> A film by Aidan Wedge
                </p>
                <h2>
                  <span className="line-mask">
                    <Link className="reveal-line" to={`/project/${film.slug}`}>
                      Death of the
                    </Link>
                  </span>
                  <span className="line-mask">
                    <Link className="reveal-line" to={`/project/${film.slug}`}>
                      Western Icon
                    </Link>
                  </span>
                </h2>
                {film.description && (
                  <p className="chapter-description">{film.description}</p>
                )}
                <div className="chapter-links">
                  <Link className="text-link" to={`/project/${film.slug}`}>
                    Enter the film
                  </Link>
                  <Link className="quiet-link" to="/project/rollout">
                    Rollout
                  </Link>
                  <Link className="quiet-link" to="/project/lore">
                    Lore
                  </Link>
                </div>
              </div>
              <WorkImage project={film} />
              <span className="chapter-margin-note">A world of its own.</span>
            </section>
          )}
          {micros && (
            <section className="chapter chapter-micros">
              <WorkImage
                project={{ ...micros, cover: microFilm?.cover || micros.cover }}
              />
              <div className="chapter-copy">
                <p className="eyebrow chapter-category">
                  <Star className="tiny-star" /> A collection of short works
                </p>
                <h2>
                  <span className="line-mask">
                    <Link className="reveal-line" to="/project/micros">
                      Micros
                    </Link>
                  </span>
                </h2>
                <p className="chapter-description">
                  Seven films.
                  <br />
                  Seven different ways of seeing.
                </p>
                <Link className="text-link" to="/project/micros">
                  Explore the collection
                </Link>
                <div className="micro-titles">
                  {projects
                    .filter((p) => p.parent === "micros")
                    .slice(0, 3)
                    .map((p) => (
                      <Link to={`/project/${p.slug}`} key={p.slug}>
                        {p.title}
                      </Link>
                    ))}
                </div>
              </div>
            </section>
          )}
          {scripture && (
            <section className="chapter chapter-scripture">
              <div className="chapter-copy">
                <p className="eyebrow chapter-category">
                  <Star className="tiny-star" /> Essays & reflections
                </p>
                <h2>
                  <span className="line-mask">
                    <Link className="reveal-line" to="/project/scripture">
                      Scripture
                    </Link>
                  </span>
                </h2>
                <p className="chapter-description">
                  A place for the things
                  <br />
                  that find their way into words.
                </p>
                <Link className="text-link" to="/project/scripture">
                  Read the collection
                </Link>
              </div>
              <div className="home-essays">
                {essays.map((p) => (
                  <Link to={`/project/${p.slug}`} key={p.slug}>
                    <span className="eyebrow">
                      {p.displayDate || "An essay"}
                    </span>
                    <span className="home-essay-title">{p.title}</span>
                    <span className="essay-read">
                      Read essay <Plus size={17} strokeWidth={1} />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <section
            className="journey-outro horizon"
            id="horizon"
            aria-labelledby="horizon-heading"
          >
            <img
              className="horizon-moon"
              src="/media/moon-future.webp"
              alt=""
              loading="lazy"
              width="1024"
              height="1024"
            />
            <span className="eyebrow horizon-kicker">
              Everything still to come
            </span>
            <h2 id="horizon-heading" tabIndex={-1}>
              The future is
              <br />
              <em>still unwritten.</em>
            </h2>
            <p className="horizon-description">
              More stories to tell.
              <br />
              More sky to grow into.
            </p>
            <Link className="text-link" to="/index">
              Explore all work
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
