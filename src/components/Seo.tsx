import { useEffect } from "react";

export default function Seo({
  title = "An ongoing ascent",
  description,
}: {
  title?: string;
  description?: string;
}) {
  useEffect(() => {
    document.title =
      title === "An ongoing ascent"
        ? "Aidan Wedge — An ongoing ascent"
        : `${title} — Aidan Wedge`;
    const meta = document.querySelector('meta[name="description"]');
    meta?.setAttribute(
      "content",
      description ||
        "Films, words, and the space between. Explore the creative work of Aidan Wedge.",
    );
  }, [title, description]);
  return null;
}
