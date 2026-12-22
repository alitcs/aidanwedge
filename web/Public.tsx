import { useState, useEffect, useRef, type CSSProperties } from "react"
import { ArrowDown, ArrowUpRight, ArrowRight, ArrowLeft, Grid2X2, Play, Pause, Search } from "lucide-react"
import type { Page, Summary, Block, Entry } from "./model"
import { path, youtube, sequence } from "./routes"
const light = (url: string) =>
  url.replace(/^\/media\/(film-title|luna|perfect-blue|retrospective)\.jpg$/, "/media/$1.webp")
const pad = (i: number) => String(i).padStart(2, "0")
function Mark() {
  return (
    <svg aria-hidden="true" width="42" height="42" viewBox="-22 -22 44 44" fill="none" stroke="currentColor">
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} transform={"rotate(" + i * 15 + ")"} d={i % 3 ? "M0 -4V-15" : "M0 -1V-21"} />
      ))}
      <circle r="10" strokeWidth=".6" />
    </svg>
  )
}
function Header({ settings: s, home = false }: { settings: Entry; home?: boolean }) {
  return (
    <header className={home ? "mast" : "bar"}>
      <a href="/" className="logo" aria-label={s.title}>
        <Mark />
        <span>{home ? s.tagline : s.title}</span>
      </a>
      <nav>
        <a href="/work">
          <Grid2X2 size={16} />
          {s.allLabel}
        </a>
        <a href="/bio">
          {s.bioLabel}
          <ArrowUpRight size={17} />
        </a>
      </nav>
    </header>
  )
}
function Orbit() {
  const lines = Array.from({ length: 11 }, (_, i) => i + 1)
  return (
    <div className="orbit" aria-hidden="true">
      <img src="/media/luna.webp" alt="" />
      <svg aria-hidden="true" viewBox="-180 -180 360 360" stroke="currentColor" fill="none" strokeWidth=".7">
        <circle r="177" strokeDasharray="4 13" />
        <circle r="137" />
        <circle r="113" strokeDasharray="1 5" />
        <path d="M-182 0h13m338 0h13M0-183v13M0 170v13" />
        <g transform="rotate(-25)">
          <ellipse rx="238" ry="45" />
          <circle cx="-222" cy="-16" r="3" fill="currentColor" />
          <circle cx="190" cy="27" r="5" fill="currentColor" />
        </g>
        <g className="globe" transform="rotate(22)" strokeWidth=".64">
          <circle r="94" />
          {lines.map((i) => (
            <ellipse key={i} rx={(94 * i) / 12} ry="94" />
          ))}
          {lines.map((i) => (
            <ellipse
              key={i}
              rx={94 * Math.sin((i * Math.PI) / 12)}
              ry={11 * Math.sin((i * Math.PI) / 12)}
              cy={93 * Math.cos((i * Math.PI) / 12)}
            />
          ))}
        </g>
      </svg>
    </div>
  )
}
function Flight() {
  return (
    <div className="flight" aria-hidden="true">
      <svg aria-hidden="true" className="jet" fill="currentColor" viewBox="0 0 100 100">
        <path d="M1 50Q4 45 19 45H38L62 5L70 3L54 45L83 47L94 34H99L94 49V51L99 66H94L83 53L54 55L70 97L62 95L38 55H19Q4 55 1 50M37 25h14v5H37zM37 70h14v5H37z" />
      </svg>
      <i />
      <i />
      <b>✦</b>
    </div>
  )
}
function Cover({ item: e, priority = false }: { item: Summary; priority?: boolean }) {
  return e.poster ? (
    <img
      className="cover"
      loading={priority ? "eager" : "lazy"}
      src={light(e.poster)}
      alt=""
      style={{ objectPosition: e.x + "% " + e.y + "%" }}
    />
  ) : (
    <span className="letter">{e.short || e.title}</span>
  )
}
function Home(p: Page) {
  const items = sequence(p.items, p.feature)
  const [first, ...rest] = items
  const [still, set] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const mode = new URLSearchParams(p.query).get("study")
  const variant = mode === "dots" || mode === "dusk" ? mode : "double"
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => set(media.matches || localStorage.getItem("still") === "on")
    apply()
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [])
  useEffect(() => {
    if (!stage.current || !first || still) return
    let stop = () => {},
      alive = true
    import("./motion")
      .then((m) => {
        if (alive && stage.current) stop = m.motion(stage.current, first, variant)
      })
      .catch(() => {})
    return () => {
      alive = false
      stop()
    }
  }, [first, still, variant])
  const [name, ...last] = p.settings.title.split(" ")
  return (
    <main className={"home " + (still ? "still " : "") + variant} id="main">
      <div ref={stage} className="stage">
        <section className="scene" aria-label="Aidan Wedge">
          <div className="plate" />
          <div className="strip">
            {first?.poster && (
              <img
                alt=""
                src={light(first.poster)}
                style={{ objectPosition: first.x + "% " + first.y + "%" }}
              />
            )}
            <div className="registration">
              <span>✳</span>
            </div>
          </div>
          <Orbit />
          <div className="ink" />
          <Flight />
          <h1>
            <span>{name}</span>
            <i>{last.join(" ")}</i>
          </h1>
          {first && (
            <>
              <a className="frame" tabIndex={-1} aria-label={first.title} href={path(first)}>
                <Cover item={first} priority />
                <Play fill="currentColor" />
              </a>
              <canvas />
              <a href={path(first)} className="now">
                <span className="disk">
                  {first.kind === "Film" ? <Play size={17} fill="currentColor" /> : <ArrowUpRight />}
                </span>
                <span>
                  <small>Featured {first.kind}</small>
                  <strong>{first.short || first.title}</strong>
                </span>
              </a>
            </>
          )}
          <Header settings={p.settings} home />
          <a className="scroll" href={rest.length ? "#trail" : "/work"}>
            <ArrowDown size={18} /> Explore
          </a>
          <button
            type="button"
            className="toggle"
            aria-pressed={still}
            onClick={() => {
              localStorage.setItem("still", still ? "off" : "on")
              set(!still)
            }}
          >
            {still ? <Play size={15} /> : <Pause size={15} />} {still ? "Motion" : "Still mode"}
          </button>
        </section>
      </div>
      <section id="trail" aria-label="Selected work">
        {rest.map((e, i) => (
          <article key={e.id} className="stop">
            <a href={path(e)} className="print" aria-label={e.title}>
              <Cover item={e} />
            </a>
            <div>
              <small>
                {pad(i + 2)} / {pad(items.length)}　 {e.kind}
              </small>
              <h2>
                <a href={path(e)}>
                  {e.title} <ArrowUpRight />
                </a>
              </h2>
              {e.members.length > 0 && (
                <details>
                  <summary>{e.members.length} works</summary>
                  {members(e, p.items).map((m) => (
                    <a key={m.id} href={path(m)}>
                      {m.short || m.title}
                    </a>
                  ))}
                </details>
              )}
            </div>
          </article>
        ))}
        <a className="end" href="/work">
          {p.settings.allLabel} <ArrowRight />
        </a>
      </section>
    </main>
  )
}
const members = (e: Summary, items: Summary[]) => e.members.flatMap((id) => items.filter((m) => m.id === id))
function Index(p: Page) {
  const q = new URLSearchParams(p.query)
  const [term, setTerm] = useState(q.get("q") || "")
  const [filter, setFilter] = useState(q.get("in") || "")
  const all = p.items.filter((e) => e.listed && e.kind !== "Bio")
  const group = all.find((e) => e.id === filter)
  const results = (group ? members(group, all) : all.filter((e) => !filter || e.kind === filter)).filter(
    (e) => (e.title + " " + e.short).toLowerCase().includes(term.toLowerCase().trim()),
  )
  useEffect(() => {
    const query = new URLSearchParams()
    if (term) query.set("q", term)
    if (filter) query.set("in", filter)
    history.replaceState(history.state, "", "/work" + (query.size ? "?" + query : ""))
  }, [term, filter])
  return (
    <main className="wrap" id="main">
      <h1>{p.settings.allLabel}</h1>
      <form className="filters" action="/work">
        <label>
          <Search size={19} />
          <input
            name="q"
            type="search"
            placeholder="Search by title"
            aria-label="Search by title"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
        <select
          name="in"
          aria-label="Format or collection"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All formats & collections</option>
          <optgroup label="Formats">
            {[...new Set(all.map((e) => e.kind))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </optgroup>
          <optgroup label="Collections">
            {all
              .filter((e) => e.kind === "Collection")
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
          </optgroup>
        </select>
        <button
          type="button"
          onClick={() => {
            setTerm("")
            setFilter("")
          }}
        >
          Reset
        </button>
      </form>
      <div aria-live="polite">
        {!results.length && <p>No matching works. Try a different title or reset the filters.</p>}
      </div>
      <List items={results} />
    </main>
  )
}
function List({ items, grid = false }: { items: Summary[]; grid?: boolean }) {
  return (
    <ol className={grid ? "grid" : "list"}>
      {items.map((e, i) => (
        <li key={e.id}>
          <a href={path(e)}>
            <small>{pad(i + 1)}</small>
            <span className="thumb">{e.poster && <Cover item={e} />}</span>
            <strong>{e.short || e.title}</strong>
            <span className="meta">{e.date || e.kind}</span>
            <ArrowUpRight size={21} />
          </a>
        </li>
      ))}
    </ol>
  )
}
function inline(s: string) {
  return s.split(/(\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g).map((t, i) => {
    const a = t.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/)
    if (a)
      return (
        <a key={i} href={a[2]}>
          {" "}
          {a[1]}
        </a>
      )
    return t.startsWith("*") && t.endsWith("*") ? <em key={i}>{t.slice(1, -1)}</em> : t
  })
}
function Body({ e, items }: { e: Entry; items: Summary[] }) {
  const [active, activate] = useState(-1)
  const many = e.blocks.filter((b) => b.type === "Video").length > 1
  function video(b: Block, i: number) {
    const id = youtube(b.url)
    const src = id ? "https://www.youtube.com/watch?v=" + id : b.src
    const poster = b.poster || e.poster || (id ? "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" : "")
    const name = b.label || e.title
    return (
      <figure key={i} className="screen">
        <div style={{ aspectRatio: b.aspect || 16 / 9 }}>
          {active === i ? (
            id ? (
              <iframe
                title={name}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                src={"https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0"}
              />
            ) : (
              <video controls playsInline autoPlay src={src} poster={poster || undefined}>
                <track kind="captions" srcLang="en" src={b.captions || undefined} default />
              </video>
            )
          ) : (
            <button type="button" onClick={() => activate(i)} aria-label={"Play " + name}>
              {poster && <img loading={many ? "lazy" : "eager"} src={light(poster)} alt="" />}
              <span>
                <Play fill="currentColor" /> Play
              </span>
            </button>
          )}
        </div>
        <figcaption>
          {b.label}
          <a href={src}>{id ? "Watch on YouTube" : "Open video"} ↗</a>
          {b.source && !id && <a href={b.source.replace("/original/", "/t/original/")}>Original ↗</a>}
        </figcaption>
      </figure>
    )
  }
  return (
    <div className={"body " + (many ? "sheet" : "")}>
      {e.blocks.map((b, i) => {
        if (b.type === "Video") return video(b, i)
        if (b.type === "Image")
          return (
            <figure key={i}>
              {b.src && <img loading="lazy" src={b.src} alt={b.decorative ? "" : b.alt} />}
              <figcaption>{b.text}</figcaption>
            </figure>
          )
        if (b.type === "Gallery")
          return (
            <div className="gallery" key={i}>
              {b.pictures.map((pic, j) => (
                <figure key={j}>
                  <img loading="lazy" src={pic.src} alt={pic.decorative ? "" : pic.alt} />
                  <figcaption>{pic.caption}</figcaption>
                </figure>
              ))}
            </div>
          )
        if (b.type === "Related") {
          const r = items.find((x) => x.id === b.related)
          return (
            r && (
              <a key={i} className="related" href={path(r)}>
                {r.title} ↗
              </a>
            )
          )
        }
        if (b.type === "Link")
          return (
            <a className="related" href={b.url} key={i}>
              {b.text} ↗
            </a>
          )
        if (b.type === "Quote")
          return (
            <blockquote key={i}>
              {inline(b.text)}
              <cite>{b.label}</cite>
            </blockquote>
          )
        if (["Heading", "Event"].includes(b.type))
          return (
            <h2 key={i} className={b.type}>
              {b.text}
            </h2>
          )
        return (
          <p key={i} className={b.type}>
            {inline(b.text)}
          </p>
        )
      })}
    </div>
  )
}
function Contact({ s }: { s: Entry }) {
  return (
    <div className="contact">
      <a href={"mailto:" + s.email}>{s.email}</a>
      {s.blocks
        .filter((b) => b.type === "Link")
        .map((b, i) => (
          <a key={i} href={b.url}>
            {b.text} ↗
          </a>
        ))}
    </div>
  )
}
function Detail(p: Page) {
  const e = p.current!
  const collection = p.items.find((x) => x.members.includes(e.id))
  const chapters = collection ? members(collection, p.items) : []
  const n = chapters.findIndex((x) => x.id === e.id)
  const children = members(e, p.items)
  const bio = e.kind === "Bio"
  return (
    <main id="main" className={"detail " + e.kind}>
      <div className="inner">
        <a className="back" href={collection ? path(collection) : "/work"}>
          <ArrowLeft size={17} /> {collection?.title || p.settings.allLabel}{" "}
          {collection && "　" + pad(n + 1) + " / " + pad(chapters.length)}
        </a>
        <h1>{bio ? p.settings.title : e.title}</h1>
        {e.date && <small>{e.date}</small>}
        {e.summary && <p className="intro">{e.summary}</p>}
        {bio && <Contact s={p.settings} />}
      </div>
      <div className={bio ? "portrait" : ""}>
        {e.poster && !e.blocks.some((b) => b.type === "Video") && !children.length && (
          <div className="stillImage" style={{ "--focus": e.x + "% " + e.y + "%" } as CSSProperties}>
            <Cover item={e} priority />
          </div>
        )}
        <Body e={e} items={p.items} />
      </div>
      {bio && (
        <Body
          e={{ ...p.settings, blocks: p.settings.blocks.filter((b) => b.type !== "Link") }}
          items={p.items}
        />
      )}
      {children.length > 0 && <List items={children} grid={children.some((x) => x.poster !== "")} />}
      {collection && (
        <nav className="chapters">
          {chapters[n - 1] && <a href={path(chapters[n - 1])}>← {chapters[n - 1].title}</a>}
          <a href={path(collection)}>{collection.title}</a>
          {chapters[n + 1] && <a href={path(chapters[n + 1])}>{chapters[n + 1].title} →</a>}
        </nav>
      )}
    </main>
  )
}
export default function Public(p: Page) {
  useEffect(() => {
    const key = () => "return:" + location.pathname + location.search
    const target = document.querySelector<HTMLElement>(".screen > div")
    const prior = sessionStorage.getItem("filmFrame")
    sessionStorage.removeItem("filmFrame")
    if (
      target &&
      prior &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      localStorage.getItem("still") !== "on"
    ) {
      const saved = JSON.parse(prior)
      if (saved.path === location.pathname && Date.now() - saved.at < 4000) {
        const rect = target.getBoundingClientRect()
        target.animate(
          [
            {
              transformOrigin: "0 0",
              transform:
                "translate(" +
                (saved.x - rect.x) +
                "px," +
                (saved.y - rect.y) +
                "px) scale(" +
                saved.width / rect.width +
                "," +
                saved.height / rect.height +
                ")",
            },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: 380, easing: "cubic-bezier(.2,.75,.3,1)" },
        )
      }
    }
    function remember() {
      const a = document.activeElement?.closest("a")
      if (a?.matches(".frame.ready")) {
        const { x, y, width, height } = a.getBoundingClientRect()
        sessionStorage.setItem(
          "filmFrame",
          JSON.stringify({ x, y, width, height, path: a.pathname, at: Date.now() }),
        )
      }
      sessionStorage.setItem(key(), JSON.stringify([scrollY, a?.getAttribute("href")]))
    }
    const nav = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming)?.type
    if (nav === "back_forward" || nav === "reload") {
      const [y, href] = JSON.parse(sessionStorage.getItem(key()) || "[]")
      if (href)
        Array.from(document.links)
          .find((l) => l.getAttribute("href") === href && l.tabIndex >= 0)
          ?.focus({ preventScroll: true })
      if (y !== undefined) {
        window.scrollTo(0, y)
        requestAnimationFrame(() => window.scrollTo(0, y))
      }
    }
    window.addEventListener("pagehide", remember)
    return () => window.removeEventListener("pagehide", remember)
  }, [])
  return (
    <>
      <a className="skip" href={p.route === "/" ? "#trail" : "#main"}>
        Skip to content
      </a>
      {p.route === "/" ? (
        <Home {...p} />
      ) : (
        <>
          <Header settings={p.settings} />
          {p.route === "/work" ? (
            <Index {...p} />
          ) : p.current ? (
            <Detail {...p} />
          ) : (
            <main className="wrap" id="main">
              <h1>Work unavailable</h1>
              <a href="/work">Browse all work →</a>
            </main>
          )}
        </>
      )}
      <footer>
        <a href="/">{p.settings.title}</a>
        <Contact s={p.settings} />
      </footer>
    </>
  )
}
