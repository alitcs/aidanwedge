import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import { projects } from "../data/content";
import type { Project } from "../data/content";

const filters = [
  "All work",
  "Films & video",
  "Writing",
  "Collections",
] as const;
type Filter = (typeof filters)[number];

export default function IndexPage() {
  const [filter, setFilter] = useState<Filter>("All work");
  const [hovered, setHovered] = useState<Project | null>(null);
  const reduced = useReducedMotion();
  const visible = useMemo(
    () =>
      projects.filter(
        (p) =>
          filter === "All work" ||
          (filter === "Films & video" && ["film", "video"].includes(p.type)) ||
          (filter === "Writing" &&
            ["essay", "poetry", "writing"].includes(p.type)) ||
          (filter === "Collections" && p.type === "collection"),
      ),
    [filter],
  );
  return (
    <div className="index-page light-page">
      <Seo title="Work index" />
      <Header theme="light" />
      <main id="main" className="index-main">
        <div className="index-heading">
          <span className="eyebrow">A collection, always becoming</span>
          <h1>
            The work<span className="small-asterisk">✳</span>
          </h1>
          <p>
            Films, words, experiments.
            <br />
            Different paths through the same sky.
          </p>
        </div>
        <div className="index-toolbar">
          <div className="index-filters" aria-label="Filter projects">
            {filters.map((item) => (
              <button
                key={item}
                aria-pressed={filter === item}
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span className="results-count" aria-live="polite">
            {visible.length} {visible.length === 1 ? "work" : "works"}
          </span>
        </div>
        <div className="work-list">
          <div className="work-list-header" aria-hidden="true">
            <span>Project</span>
            <span>Form</span>
            <span>Collection</span>
            <span />
          </div>
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.div
                layout={!reduced}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
                key={p.slug}
              >
                <Link
                  to={`/project/${p.slug}`}
                  className="work-row"
                  onMouseEnter={() => setHovered(p)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(p)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="work-row-title">{p.title}</span>
                  <span className="work-row-category">{p.category}</span>
                  <span className="work-row-parent">
                    {p.parent
                      ? projects.find((parent) => parent.slug === p.parent)
                          ?.title
                      : "—"}
                  </span>
                  <Plus strokeWidth={1} size={21} />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div
          className={`index-hover-preview ${hovered?.cover ? "visible" : ""}`}
          aria-hidden="true"
        >
          {hovered?.cover && <img src={hovered.cover} alt="" />}
        </div>
        <p className="index-note">An open archive. A work in progress.</p>
      </main>
      <Footer light />
    </div>
  );
}
