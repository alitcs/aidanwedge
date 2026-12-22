import { createRoot } from "react-dom/client"
import { useState, useEffect, useRef, useId, type FormEvent } from "react"
import {
  entry,
  block,
  formats,
  kinds,
  slugify,
  problem,
  path,
  sequence,
  type Entry,
  type RecordData,
  type Block,
  type State,
  type Asset,
  type History,
} from "./model"
import "./studio.css"
type Catalogue = Pick<State, "records" | "feature">
type Session = { local: boolean; signedIn: boolean; editor: boolean }
async function api<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(
    "/api/" + url,
    body
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : {},
  ).catch(() => {
    throw Error("Connection lost. Your edits are still here. Check your connection and try again.")
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw Error(data?.error || "Connection lost. Retry when you’re back online.")
  return data
}
function Upload({
  type,
  onFile,
  pending,
}: {
  type: "Image" | "Video" | "Captions"
  onFile: (a: Asset) => void
  pending: (delta: number) => void
}) {
  const [status, set] = useState("")
  const [failed, fail] = useState(false)
  const req = useRef<XMLHttpRequest | null>(null)
  const last = useRef<File | null>(null)
  function send(file: File) {
    const xhr = new XMLHttpRequest()
    last.current = file
    req.current = xhr
    fail(false)
    pending(1)
    xhr.open("POST", "/api/upload?name=" + encodeURIComponent(file.name))
    xhr.setRequestHeader("Content-Type", type === "Captions" ? "text/vtt" : file.type)
    set("Uploading…")
    xhr.upload.onprogress = (e) =>
      set(e.loaded === e.total ? "Processing…" : Math.floor((e.loaded / e.total) * 100) + "%")
    xhr.onloadend = () => {
      req.current = null
      pending(-1)
      let a: (Asset & { error?: string }) | null
      try {
        a = JSON.parse(xhr.responseText)
      } catch {
        a = null
      }
      if (xhr.status === 200 && a?.src) {
        set("Ready · " + file.name)
        onFile(a)
      } else {
        fail(true)
        set(a?.error || "Upload cancelled or interrupted.")
      }
    }
    xhr.send(file)
  }
  return (
    <div className="upload">
      <label>
        Upload {type.toLowerCase()}
        <input
          type="file"
          aria-label={"Upload " + type.toLowerCase()}
          disabled={!!req.current}
          accept={
            type === "Image"
              ? "image/jpeg,image/png,image/webp"
              : type === "Video"
                ? "video/mp4,video/quicktime"
                : ".vtt"
          }
          onChange={(e) => {
            if (e.target.files?.[0]) send(e.target.files[0])
            e.target.value = ""
          }}
        />
      </label>
      <span role="status">{status}</span>
      {req.current && (
        <button type="button" onClick={() => req.current?.abort()}>
          Cancel upload
        </button>
      )}
      {failed && (
        <button type="button" onClick={() => send(last.current!)}>
          Retry upload
        </button>
      )}
    </div>
  )
}
const status = (r: RecordData) =>
  r.archived
    ? "Archived"
    : r.live
      ? r.published === r.rev
        ? "Published"
        : "Published · private changes"
      : "Draft"
function Field({
  name,
  value,
  set,
  long = false,
  hint = "",
}: {
  name: string
  value: string
  set: (s: string) => void
  long?: boolean
  hint?: string
}) {
  const id = useId()
  return (
    <label htmlFor={id}>
      {name}
      {long ? (
        <textarea
          id={id}
          rows={Math.min(16, Math.max(3, Math.ceil(value.length / 65)))}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <input id={id} value={value} onChange={(e) => set(e.target.value)} />
      )}
      {hint && <span>{hint}</span>}
    </label>
  )
}
function move<T>(a: T[], i: number, d: number) {
  const b = a.slice()
  const [v] = b.splice(i, 1)
  if (d) b.splice(i + d, 0, v)
  return b
}
function Sort({ i, n, change, what }: { i: number; n: number; change: (d: number) => void; what: string }) {
  return (
    <span className="sort">
      {i > 0 && (
        <button type="button" aria-label={"Move " + what + " up"} onClick={() => change(-1)}>
          ↑
        </button>
      )}
      {i + 1 < n && (
        <button type="button" aria-label={"Move " + what + " down"} onClick={() => change(1)}>
          ↓
        </button>
      )}
      <button type="button" aria-label={"Remove " + what} onClick={() => change(0)}>
        Remove
      </button>
    </span>
  )
}
function Studio() {
  const [session, auth] = useState<Session>()
  const [catalogue, replace] = useState<Catalogue>({ records: {}, feature: "" })
  const { records, feature } = catalogue
  const [doc, edit] = useState<Entry>()
  const [selected, select] = useState(false)
  const [dirty, mark] = useState(false)
  const [saving, busy] = useState(false)
  const [error, warn] = useState("")
  const [uploads, count] = useState(0)
  const [term, search] = useState("")
  const [filter, filterBy] = useState("")
  const [creating, create] = useState(false)
  const [preview, show] = useState("")
  const [phone, toggle] = useState(false)
  const [versions, history] = useState<History[]>([])
  const [type, choose] = useState<Block["type"]>("Paragraph")
  const [published, announce] = useState(false)
  const guard = useRef(false)
  const pending = (delta: number) => count((n) => n + delta)
  const all = Object.values(records).sort((a, b) => a.draft.order - b.draft.order)
  const options = all.filter(
    (r) => r.draft.id !== doc?.id && !r.archived && !["Settings", "Bio"].includes(r.draft.kind),
  )
  const record = doc ? records[doc.id] : undefined
  const update = (v: Partial<Entry>) => {
    edit((prev) => prev && { ...prev, ...v })
    mark(true)
    announce(false)
  }
  const open = (e?: Entry) => {
    if ((uploads || dirty) && !confirm("Leave without saving your changes?")) return
    edit(e)
    mark(false)
    warn("")
    announce(false)
    select(e ? (records[e.id]?.pendingFeature ?? e.id === feature) : false)
    history([])
    create(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    api<Session>("session")
      .then(async (s) => {
        if (s.editor) replace(await api<Catalogue>("catalogue"))
        auth(s)
      })
      .catch((e) => warn(e.message))
  }, [])
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => {
      if (dirty || uploads) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener("beforeunload", leave)
    return () => window.removeEventListener("beforeunload", leave)
  }, [dirty, uploads])
  async function save(action: string, data = doc, restoreRev?: number) {
    if (!data || guard.current || uploads) return false
    if (
      ["archive", "unpublish"].includes(action) &&
      !confirm("Remove this from the public site? Its links will return 404 until you publish again.")
    )
      return false
    const valid = entry.safeParse(data)
    const error = valid.success ? action === "publish" && problem(valid.data) : valid.error.issues[0].message
    if (error) {
      warn(error)
      const index = error.match(/Block (\d+)/)?.[1]
      document.getElementById(index ? "block-" + index : "settings")?.scrollIntoView({ block: "center" })
      return false
    }
    guard.current = true
    busy(true)
    warn("")
    try {
      const next = await api<Catalogue>("edit", {
        action,
        data,
        rev: records[data.id]?.rev || 0,
        feature:
          ["save", "publish"].includes(action) && selected !== (feature === data.id) ? selected : undefined,
        baseFeature: feature,
        restoreRev,
      })
      replace(next)
      edit(next.records[data.id].draft)
      mark(false)
      create(false)
      history([])
      announce(action === "publish")
      if (action === "archive" || action === "recover") {
        edit(undefined)
        if (action === "recover") filterBy("Draft")
      }
      if (action !== "save") window.scrollTo(0, 0)
      return true
    } catch (e) {
      warn((e as Error).message)
      return false
    } finally {
      busy(false)
      guard.current = false
    }
  }
  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = String(form.get("title")).trim()
    if (!title) return
    const base = slugify(title)
    let slug = base,
      n = 1
    while (all.some((r) => [r.draft.slug, r.live?.slug].includes(slug))) slug = base + "-" + ++n
    const data = entry.parse({
      title,
      slug,
      id: crypto.randomUUID(),
      kind: form.get("kind"),
      order: Math.ceil(all.at(-1)?.draft.order || 0) + 1,
    })
    select(false)
    save("save", data)
  }
  function blockEditor(b: Block, i: number) {
    if (!doc) return
    const patch = (v: Partial<Block>) =>
      edit((prev) => {
        if (!prev) return
        mark(true)
        announce(false)
        return { ...prev, blocks: prev.blocks.map((x, j) => (j === i ? { ...x, ...v } : x)) }
      })
    const name = b.type + " " + (i + 1)
    return (
      <section id={"block-" + (i + 1)} key={i + b.type} className="piece">
        <div className="between">
          <b>
            {i + 1}　{b.type}
          </b>
          <Sort
            i={i}
            n={doc.blocks.length}
            what={name}
            change={(d) => update({ blocks: move(doc.blocks, i, d) })}
          />
        </div>
        {b.type === "Video" ? (
          <>
            <Field
              name="YouTube URL"
              value={b.url}
              set={(url) => patch({ url, src: "", source: "", aspect: undefined })}
            />
            <Upload
              type="Video"
              pending={pending}
              onFile={(a) =>
                patch({
                  src: a.src,
                  poster: a.poster,
                  url: "",
                  source: "",
                  aspect: (a.width || 16) / (a.height || 9),
                })
              }
            />
            {b.src && (
              <video src={b.src} controls preload="none" poster={b.poster}>
                <track kind="captions" src={b.captions || undefined} srcLang="en" />
              </video>
            )}
            <Upload type="Captions" pending={pending} onFile={(a) => patch({ captions: a.src })} />
            {b.captions && <span>Captions attached</span>}
            <Field name="Caption" value={b.label} set={(label) => patch({ label })} />
          </>
        ) : b.type === "Image" ? (
          <>
            <Upload type="Image" pending={pending} onFile={(a) => patch({ src: a.src })} />
            {b.src && <img src={b.src} alt="" />}
            <Field name="Alternative text" value={b.alt} set={(alt) => patch({ alt })} />
            <label>
              <input
                type="checkbox"
                checked={b.decorative}
                onChange={(e) => patch({ decorative: e.target.checked })}
              />{" "}
              Decorative
            </label>
            <Field name="Caption or attribution" value={b.text} set={(text) => patch({ text })} />
          </>
        ) : b.type === "Gallery" ? (
          <>
            {b.pictures.map((pic, j) => (
              <div key={pic.src + j}>
                <img src={pic.src} alt="" />
                <Sort
                  what={"image " + (j + 1)}
                  i={j}
                  n={b.pictures.length}
                  change={(d) => patch({ pictures: move(b.pictures, j, d) })}
                />
                <Field
                  name="Alternative text"
                  value={pic.alt}
                  set={(alt) => patch({ pictures: b.pictures.map((p, k) => (k === j ? { ...p, alt } : p)) })}
                />
                <Field
                  name="Caption"
                  value={pic.caption}
                  set={(caption) =>
                    patch({ pictures: b.pictures.map((p, k) => (k === j ? { ...p, caption } : p)) })
                  }
                />
              </div>
            ))}
            <Upload
              type="Image"
              pending={pending}
              onFile={(a) =>
                patch({
                  pictures: [
                    ...b.pictures,
                    { src: a.src, alt: "", caption: "", source: "", decorative: false },
                  ],
                })
              }
            />
          </>
        ) : b.type === "Related" ? (
          <label>
            Related work
            <select value={b.related} onChange={(e) => patch({ related: e.target.value })}>
              <option value="">Choose…</option>
              {options.map((r) => (
                <option value={r.draft.id} key={r.draft.id}>
                  {r.draft.title}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <>
            <Field
              name={b.type === "Link" ? "Label" : b.type === "Event" ? "Milestone" : b.type}
              value={b.text}
              set={(text) => patch({ text })}
              long={!["Link", "Heading", "Event"].includes(b.type)}
            />
            {b.type === "Link" && <Field name="URL" value={b.url} set={(url) => patch({ url })} />}
            {b.type === "Quote" && (
              <Field name="Attribution" value={b.label} set={(label) => patch({ label })} />
            )}
          </>
        )}
      </section>
    )
  }
  const alerts = error && (
    <div role="alert">
      {error}{" "}
      {error.includes("expired") && (
        <a target="_blank" href="/admin" rel="noreferrer">
          Sign in
        </a>
      )}{" "}
      {error.includes("revision") && <a href="/admin">Reload</a>}
    </div>
  )
  const locked = saving || uploads > 0
  const settings = doc?.kind === "Settings"
  const project = doc && !settings && doc.kind !== "Bio"
  const place = doc
    ? sequence(
        [...all.filter((r) => r.live && r.draft.id !== doc.id).map((r) => r.live!), doc].sort(
          (a, b) => a.order - b.order,
        ),
        selected ? doc.id : feature === doc.id ? "" : feature,
      ).findIndex((x) => x.id === doc.id) + 1
    : 0
  return (
    <div className="studio">
      <header>
        <a href="/">
          Aidan Wedge <i>Studio</i>
        </a>
        <div>
          {session?.local && <small>Local development</small>}
          {session?.signedIn && (
            <form method="post" action="/auth/logout">
              <button type="submit">Sign out</button>
            </form>
          )}
        </div>
      </header>
      {alerts}
      {!session?.editor ? (
        <main className="signin">
          <h1>{session?.signedIn ? "Editor access required" : "Studio"}</h1>
          {session && !session.signedIn && (
            <>
              <form method="post" action="/auth/login">
                <button type="submit" className="primary">
                  Sign in
                </button>
              </form>
              {session.local && (
                <form method="post" action="/auth/login?role=viewer">
                  <button type="submit">Test non-editor access</button>
                </form>
              )}
            </>
          )}
        </main>
      ) : !doc ? (
        <main>
          <div className="between">
            <h1>Projects</h1>
            <button type="button" className="primary" onClick={() => create(true)}>
              + Add project
            </button>
          </div>
          {creating && (
            <form className="piece" onSubmit={start}>
              <label>
                Project title
                <input name="title" required maxLength={300} />
              </label>
              <label>
                Format
                <select aria-label="Format" name="kind">
                  {kinds.slice(0, -2).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <button type="submit" className="primary" disabled={saving}>
                Create draft
              </button>{" "}
              <button type="button" onClick={() => create(false)}>
                Cancel
              </button>
            </form>
          )}
          <div className="between tools">
            <input
              placeholder="Find a project"
              aria-label="Search projects"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
            <select aria-label="Filter status" value={filter} onChange={(e) => filterBy(e.target.value)}>
              <option value="">All statuses</option>
              {["Published", "Draft", "Archived"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {all
            .filter(
              (r) => r.draft.title.toLowerCase().includes(term.toLowerCase()) && status(r).startsWith(filter),
            )
            .map((r) => (
              <button type="button" className="project" key={r.draft.id} onClick={() => open(r.draft)}>
                <span>
                  {r.draft.kind}
                  {!r.draft.listed ? " · Direct link" : ""}
                </span>
                <strong>
                  {r.draft.title}
                  {r.draft.id === feature ? " ✦" : ""}
                </strong>
                <span>{status(r)}</span>
              </button>
            ))}
        </main>
      ) : (
        <main>
          <div className="actions">
            <button type="button" onClick={() => open()} disabled={locked}>
              ← Projects
            </button>
            <span role="status">
              {saving
                ? "Saving…"
                : dirty
                  ? "Unsaved"
                  : published
                    ? "Published"
                    : record
                      ? "Saved " + new Date(record.when).toLocaleTimeString()
                      : ""}
            </span>
            {record?.live && (
              <a href={path(record.live)} target="_blank" rel="noreferrer">
                View live ↗
              </a>
            )}
            <button type="button" disabled={locked} onClick={() => save("save")}>
              Save draft
            </button>
            <button
              type="button"
              disabled={locked}
              onClick={async () => {
                if (!dirty || (await save("save"))) show("page")
              }}
            >
              Preview
            </button>
            {record?.archived ? (
              <button type="button" className="primary" onClick={() => save("recover")}>
                Restore
              </button>
            ) : (
              <button type="button" disabled={locked} className="primary" onClick={() => save("publish")}>
                Publish
              </button>
            )}
          </div>
          <fieldset disabled={saving}>
            <legend>
              {doc.kind} · {record && status(record)}
            </legend>
            <Field name={settings ? "Name" : "Title"} value={doc.title} set={(title) => update({ title })} />
            {settings ? (
              <>
                {(["tagline", "email", "allLabel", "bioLabel"] as const).map((k, i) => (
                  <Field
                    key={k}
                    name={["Description", "Public email", "Work link", "Bio link"][i]}
                    value={doc[k]}
                    set={(v) => update({ [k]: v })}
                  />
                ))}
              </>
            ) : (
              <>
                <Field name="Summary" value={doc.summary} set={(summary) => update({ summary })} long />
                <div className="piece">
                  <b>Poster</b>
                  {doc.poster && (
                    <>
                      <img
                        className="crop"
                        src={doc.poster}
                        alt=""
                        style={{ objectPosition: doc.x + "% " + doc.y + "%" }}
                      />
                      {(["x", "y"] as const).map((k) => (
                        <label key={k}>
                          {k === "x" ? "Across" : "Down"}
                          <input
                            type="range"
                            value={doc[k]}
                            onChange={(e) => update({ [k]: Number(e.target.value) })}
                          />
                        </label>
                      ))}
                      <button type="button" onClick={() => update({ poster: "" })}>
                        Remove poster
                      </button>
                    </>
                  )}
                  <Upload type="Image" pending={pending} onFile={(a) => update({ poster: a.src })} />
                </div>
              </>
            )}
            {project && (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={(e) => {
                      select(e.target.checked)
                      mark(true)
                    }}
                  />{" "}
                  Feature on home
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={doc.trail}
                    onChange={(e) => update({ trail: e.target.checked })}
                  />{" "}
                  Include on the trail
                </label>
                <label>
                  Portfolio position
                  <select
                    aria-label="Portfolio position"
                    value=""
                    onChange={(e) => {
                      const i = Number(e.target.value)
                      const a = options[i - 1]?.draft.order,
                        b = options[i]?.draft.order
                      update({
                        order: a === undefined ? (b ?? 1) - 1 : b === undefined ? a + 1 : (a + b) / 2,
                      })
                    }}
                  >
                    <option value="" disabled>
                      Trail · {place || "Off"}
                    </option>
                    <option value="0">First</option>
                    {options.map((r, i) => (
                      <option value={i + 1} key={r.draft.id}>
                        After {r.draft.title}
                      </option>
                    ))}
                  </select>
                </label>
                {doc.kind !== "Collection" && (
                  <>
                    <label>
                      Collection
                      <select
                        aria-label="Collection"
                        value={doc.group}
                        onChange={(e) => update({ group: e.target.value, position: 1 })}
                      >
                        <option value="">None</option>
                        {options
                          .filter((r) => r.live?.kind === "Collection")
                          .map((r) => (
                            <option key={r.draft.id} value={r.draft.id}>
                              {r.draft.title}
                            </option>
                          ))}
                      </select>
                    </label>
                    {doc.group && (
                      <label>
                        Chapter position
                        <input
                          type="number"
                          min="1"
                          value={doc.position}
                          onChange={(e) => update({ position: Number(e.target.value) })}
                        />
                      </label>
                    )}
                  </>
                )}
              </>
            )}
            {doc.kind === "Collection" && (
              <section className="piece">
                <b>Chapter order</b>
                {doc.members.map((id, i) => (
                  <div key={id} className="between">
                    {i + 1}. {records[id]?.draft.title}
                    <Sort
                      what={"chapter " + (i + 1)}
                      i={i}
                      n={doc.members.length}
                      change={(d) => update({ members: move(doc.members, i, d) })}
                    />
                  </div>
                ))}
                <select
                  value=""
                  aria-label="Add chapter"
                  onChange={(e) => update({ members: [...doc.members, e.target.value] })}
                >
                  <option value="" disabled>
                    Add chapter…
                  </option>
                  {options
                    .filter((r) => !doc.members.includes(r.draft.id))
                    .map((r) => (
                      <option key={r.draft.id} value={r.draft.id}>
                        {r.draft.title}
                      </option>
                    ))}
                </select>
              </section>
            )}
            <details id="settings">
              <summary>Settings</summary>
              <Field name="Slug" value={doc.slug} set={(slug) => update({ slug })} />
              <Field
                name="Search result title"
                value={doc.seo}
                set={(seo) => update({ seo })}
                hint="Leave blank to use the public title and artist name."
              />
              <Field name="Short title" value={doc.short} set={(short) => update({ short })} />
              <Field name="Display date" value={doc.date} set={(date) => update({ date })} />
              {project && (
                <label>
                  <input
                    type="checkbox"
                    checked={!doc.listed}
                    onChange={(e) => update({ listed: !e.target.checked })}
                  />{" "}
                  Direct link only
                </label>
              )}
            </details>
            <h2>Content</h2>
            <p>Use *italics* or [link text](https://example.com) in paragraphs.</p>
            {doc.blocks.map(blockEditor)}
            <div className="between tools">
              <select
                value={type}
                aria-label="Block type"
                onChange={(e) => choose(e.target.value as Block["type"])}
              >
                {formats.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <button
                type="button"
                className="primary"
                disabled={locked}
                onClick={() => update({ blocks: [...doc.blocks, block.parse({ type })] })}
              >
                + Add block
              </button>
            </div>
          </fieldset>
          <button
            type="button"
            onClick={() =>
              api<History[]>("history/" + doc.id)
                .then(history)
                .catch((e) => warn(e.message))
            }
          >
            Revision history
          </button>
          {versions.map((v) => (
            <div className="between" key={v.rev}>
              #{v.rev} · {v.action} · {new Date(v.when).toLocaleString()}
              <button type="button" disabled={locked} onClick={() => save("restore", doc, v.rev)}>
                Restore as draft
              </button>
            </div>
          ))}
          <hr />
          {record?.live && project && (
            <button type="button" disabled={locked} onClick={() => save("unpublish")}>
              Unpublish
            </button>
          )}
          {project && !record?.archived && (
            <button type="button" disabled={locked} onClick={() => save("archive")}>
              Archive
            </button>
          )}
          {preview && (
            <div className="preview">
              <div>
                <button type="button" onClick={() => show("")}>
                  ← Edit
                </button>
                <button type="button" onClick={() => toggle(!phone)}>
                  {phone ? "Desktop" : "Phone"}
                </button>
                <button type="button" onClick={() => show(preview === "home" ? "page" : "home")}>
                  {preview === "home" ? "Project" : "Home"} · {place || "Off trail"}
                </button>
              </div>
              <iframe
                title="Private preview"
                style={{ maxWidth: phone ? 390 : "100%" }}
                src={
                  "/preview/" +
                  doc.id +
                  "?home=" +
                  Number(preview === "home") +
                  "&feature=" +
                  Number(selected)
                }
              />
            </div>
          )}
        </main>
      )}
    </div>
  )
}
createRoot(document.getElementById("root")!).render(<Studio />)
