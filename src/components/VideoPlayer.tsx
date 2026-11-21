import { useState } from "react";
import { Play } from "lucide-react";

export function youtubeId(src: string) {
  return (
    src.match(/(?:youtu\.be\/|embed\/|[?&]v=)([\w-]{11})/)?.[1] ??
    (/^[\w-]{11}$/.test(src) ? src : "")
  );
}

export default function VideoPlayer({
  src,
  provider,
  title,
  poster,
}: {
  src: string;
  provider: "youtube" | "file";
  title: string;
  poster?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(src);
  const thumbnail =
    poster || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined);
  return (
    <div className="video-block">
      <div className="video-frame">
        {playing ? (
          provider === "youtube" && id ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video
              src={src}
              poster={poster}
              title={title}
              autoPlay
              controls
              playsInline
              preload="metadata"
            />
          )
        ) : (
          <button
            className="video-poster"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title}`}
          >
            {thumbnail && <img src={thumbnail} alt="" loading="lazy" />}
            <span className="play-disc">
              <Play size={21} fill="currentColor" strokeWidth={1} />
            </span>
            <span className="video-caption">Play {title}</span>
          </button>
        )}
      </div>
      <div className="video-credit">
        <span>{title}</span>
        <a
          href={
            provider === "youtube" && id
              ? `https://www.youtube.com/watch?v=${id}`
              : src
          }
          target="_blank"
          rel="noreferrer"
        >
          {provider === "youtube" ? "Watch on YouTube" : "Open original video"}
        </a>
      </div>
    </div>
  );
}
