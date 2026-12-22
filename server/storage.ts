import { DatabaseSync } from "node:sqlite"
import pg from "pg"
import fs from "node:fs"
import { blank, type State, type History } from "../web/model"
export const root = process.env.DATA_DIR || ".local-data"
fs.mkdirSync(root, { recursive: true })
const production = process.env.NODE_ENV === "production"
if (production && (!process.env.PGHOST || !process.env.PGPASSWORD || !process.env.MEDIA_BUCKET))
  throw Error("Production requires Postgres and a private media bucket")
if (process.argv.includes("--local") && (process.env.PGHOST || process.env.MEDIA_BUCKET))
  throw Error("Use a separate environment for local development")
const pool = process.env.PGHOST
  ? new pg.Pool({
      ssl: { ca: fs.readFileSync(process.env.PG_CA || "rds.pem", "utf8"), rejectUnauthorized: true },
    })
  : null
const db = pool ? null : new DatabaseSync(root + "/portfolio.db")
db?.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL")
type Row = { body: string }
type Query = (sql: string, ...params: (string | number)[]) => Promise<Row[]>
const query: Query = async (sql, ...args) => {
  if (pool) return (await pool.query(sql, args)).rows
  const statement = db!.prepare(sql.replace(/\$\d+/g, "?"))
  return statement.all(...args) as Row[]
}
await query("CREATE TABLE IF NOT EXISTS catalogue (id int primary key,body text not null)")
await query("INSERT INTO catalogue VALUES (1,$1) ON CONFLICT DO NOTHING", JSON.stringify(blank()))
await query(
  "CREATE TABLE IF NOT EXISTS revisions (id text, rev integer, body text not null, PRIMARY KEY(id,rev))",
)
await query("CREATE TABLE IF NOT EXISTS identities (id text primary key,expires bigint,body text not null)")
export const load = async (q = query): Promise<State> =>
  JSON.parse((await q("SELECT body FROM catalogue WHERE id=1"))[0].body)
export const history = async (id: string): Promise<History[]> =>
  (await query("SELECT body FROM revisions WHERE id=$1 ORDER BY rev DESC", id)).map((x) => JSON.parse(x.body))
export type Change = (s: State, append: (h: History) => void) => void
let tail = Promise.resolve()
export function update(change: Change) {
  const job = tail.then(async () => {
    const client = await pool?.connect()
    const q: Query = client ? async (sql, ...args) => (await client.query(sql, args)).rows : query
    try {
      await q(client ? "BEGIN" : "BEGIN IMMEDIATE")
      if (client) await q("SELECT id FROM catalogue WHERE id=1 FOR UPDATE")
      const state = await load(q)
      const events: History[] = []
      const oldRevision = new Map<string, number>()
      for (const row of (await q("SELECT id,MAX(rev) AS rev FROM revisions GROUP BY id")) as unknown as {
        id: string
        rev: number
      }[])
        oldRevision.set(row.id, Number(row.rev))
      change(state, (h) => {
        const id = h.data.draft.id
        const highest = oldRevision.get(id) || 0
        if (h.rev <= highest) {
          if (h.data.published === h.rev) h.data.published = highest + 1
          h.data.rev = h.rev = highest + 1
        }
        events.push(structuredClone(h))
      })
      for (const h of events)
        await q("INSERT INTO revisions VALUES ($1,$2,$3)", h.data.draft.id, h.rev, JSON.stringify(h))
      await q("UPDATE catalogue SET body=$1 WHERE id=1", JSON.stringify(state))
      await q("COMMIT")
      return state
    } catch (e) {
      await q("ROLLBACK")
      throw e
    } finally {
      client?.release()
    }
  })
  tail = job.then(
    () => {},
    () => {},
  )
  return job
}
export async function putSession(id: string, value: unknown, expires: number) {
  await query("DELETE FROM identities WHERE expires <= $1", Date.now())
  await query("INSERT INTO identities VALUES($1,$2,$3)", id, expires, JSON.stringify(value))
}
export async function session(id: string, consume = false) {
  const result = await query(
    consume
      ? "DELETE FROM identities WHERE id=$1 AND expires>$2 RETURNING body"
      : "SELECT body FROM identities WHERE id=$1 AND expires>$2",
    id,
    Date.now(),
  )
  return result.length ? JSON.parse(result[0].body) : null
}
export const close = async () => {
  db?.close()
  await pool?.end()
}
