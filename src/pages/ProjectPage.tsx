import { Link, useParams } from "react-router-dom";
import { useEffect } from "react";
import { Plus } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import VideoPlayer from "../components/VideoPlayer";
import { getProject, projects } from "../data/content";
import type { ContentBlock } from "../data/content";

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case "heading":
      return <h2>{block.text}</h2>;
    case "paragraph":
      return <p>{block.text}</p>;
    case "quote":
      return (
        <blockquote>
          {block.text}
          {block.attribution && <cite>{block.attribution}</cite>}
        </blockquote>
      );
    case "poetry":
      return <div className="poetry-block">{block.text}</div>;
    case "image":
      return (
        <figure>
          <img src={block.src} alt={block.alt} loading="lazy" />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    case "video":
      return <VideoPlayer {...block} />;
    case "link":
      return (
        <p>
          <a
            className="text-link"
            href={block.href}
            target="_blank"
            rel="noreferrer"
          >
            {block.label}
          </a>
        </p>
      );
    default:
      return null;
  }
}

export default function ProjectPage() {
  const { slug = "" } = useParams();
  const project = getProject(slug);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty(
        "--reading-progress",
        `${max > 0 ? (window.scrollY / max) * 100 : 0}%`,
      );
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [slug]);
  if (!project)
    return (
      <div className="not-found">
        <Header theme="light" />
        <main id="main">
          <span className="eyebrow">A little off course</span>
          <h1>
            This work
            <br />
            is out of view.
          </h1>
          <Link to="/index" className="text-link">
            Explore the work index
          </Link>
        </main>
      </div>
    );
  const isWriting = ["essay", "writing", "poetry"].includes(project.type);
  const firstVideo =
    !isWriting && project.slug !== "render"
      ? project.blocks.find((b) => b.type === "video")
      : undefined;
  const children =
    project.children?.map((s) => getProject(s)).filter((p) => !!p) || [];
  const parent = project.parent ? getProject(project.parent) : undefined;
  const related =
    project.related?.map((s) => getProject(s)).filter((p) => !!p) || [];
  const body = project.blocks.filter((b) => b !== firstVideo);
  const family =
    parent?.children?.map((s) => getProject(s)).filter((p) => !!p) ||
    projects.filter((p) => p.type === project.type);
  const next =
    family[
      (family.findIndex((p) => p.slug === project.slug) + 1) % family.length
    ];
  const dark =
    !isWriting &&
    project.type !== "writing" &&
    project.slug !== "scripture" &&
    project.slug !== "lore";
  const alternateMedia = project.media.filter(
    (m) =>
      m.type === "video" &&
      !project.blocks.some((b) => b.type === "video" && b.src === m.src),
  );

  return (
    <div
      className={`project-page ${project.slug === "render" ? "render-page" : ""} ${isWriting ? "writing-page" : ""} ${dark ? "dark-page" : "light-page"}`}
    >
      <Seo
        title={project.title}
        description={project.excerpt || project.description?.slice(0, 155)}
      />
      <Header theme={dark ? "dark" : "light"} />
      {isWriting && <div className="reading-progress" aria-hidden="true" />}
      <main id="main">
        <div className="project-heading">
          <div className="project-breadcrumb">
            <Link to={parent ? `/project/${parent.slug}` : "/index"}>
              {parent ? parent.title : "All work"}
            </Link>
            <span>/</span>
            <span>{project.category}</span>
          </div>
          <h1>{project.title}</h1>
          <div className="project-meta">
            <span>Aidan Wedge</span>
            {project.displayDate && (
              <time dateTime={project.date}>{project.displayDate}</time>
            )}
            {isWriting && (
              <span>
                {Math.max(
                  1,
                  Math.ceil(
                    project.blocks.reduce(
                      (total, b) =>
                        total + ("text" in b ? b.text.split(/\s+/).length : 0),
                      0,
                    ) / 220,
                  ),
                )}{" "}
                min read
              </span>
            )}
          </div>
          {project.description && !isWriting && (
            <p className="project-description">{project.description}</p>
          )}
        </div>
        {firstVideo?.type === "video" && (
          <div className="feature-player">
            <VideoPlayer
              {...firstVideo}
              poster={firstVideo.poster || project.cover}
            />
          </div>
        )}
        {body.length > 0 && (
          <div
            className={`project-body ${isWriting || project.slug === "lore" ? "prose-body" : ""}`}
          >
            {body.map((block, i) => (
              <Block block={block} key={`${slug}-${i}`} />
            ))}
          </div>
        )}
        {children.length > 0 && (
          <section
            className={`collection-content ${project.slug === "scripture" ? "essay-collection" : ""}`}
            aria-label={`Works in ${project.title}`}
          >
            <div className="collection-label">
              <span className="eyebrow">Inside the collection</span>
              <span>
                {children.length} {children.length === 1 ? "work" : "works"}
              </span>
            </div>
            {children.map((p) => (
              <Link
                className={`collection-entry ${p.cover ? "has-image" : ""}`}
                key={p.slug}
                to={`/project/${p.slug}`}
              >
                {p.cover && (
                  <div className="collection-image">
                    <img
                      src={p.cover}
                      alt={`Still from ${p.title}`}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="collection-copy">
                  <span className="eyebrow">{p.displayDate || p.category}</span>
                  <h2>{p.title}</h2>
                  {p.excerpt && <p>{p.excerpt}</p>}
                  <span className="text-link">
                    {["essay", "writing"].includes(p.type)
                      ? "Read the piece"
                      : "Explore the work"}
                  </span>
                </div>
                <Plus size={24} strokeWidth={1} />
              </Link>
            ))}
          </section>
        )}
        {related.length > 0 && (
          <section className="related-work">
            <span className="eyebrow">In the same world</span>
            {related.map((p) => (
              <Link to={`/project/${p.slug}`} key={p.slug}>
                <span>{p.title}</span>
                <span>{p.category}</span>
                <Plus size={22} strokeWidth={1} />
              </Link>
            ))}
          </section>
        )}
        {alternateMedia.length > 0 && (
          <details className="alternate-media">
            <summary>Original media sources</summary>
            {alternateMedia.map((m, i) => (
              <a href={m.src} key={m.src} target="_blank" rel="noreferrer">
                {m.title}
                {alternateMedia.length > 1 ? ` · ${i + 1}` : ""} — original file
              </a>
            ))}
          </details>
        )}
        <div className="project-source">
          <a
            className="quiet-link"
            href={project.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            View the original publication
          </a>
          <Link className="quiet-link" to="/index">
            Back to all work
          </Link>
        </div>
        {next && next.slug !== project.slug && (
          <Link className="next-project" to={`/project/${next.slug}`}>
            <span className="eyebrow">Keep wandering</span>
            <span>{next.title}</span>
            <span className="text-link">Explore next</span>
          </Link>
        )}
      </main>
      <Footer light={!dark} />
    </div>
  );
}
