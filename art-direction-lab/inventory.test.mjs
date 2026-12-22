import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { sync } from "./sync.mjs"
test("Read-only discovery, order, stable IDs and damaged files", async () => {
  const here = process.cwd()
  fs.mkdirSync("review", { recursive: true })
  const tmp = fs.mkdtempSync(path.resolve("review/inventory-"))
  const base = path.join(tmp, "lab")
  try {
    fs.mkdirSync(path.join(tmp, "images"))
    fs.mkdirSync(path.join(base, "www"), { recursive: true })
    for (const n of ["bodoni-moda", "ibm-plex-mono"]) {
      const dir = "node_modules/@fontsource/" + n + "/files"
      fs.mkdirSync(path.join(base, dir), { recursive: true })
      const file = dir + "/" + n + "-latin-400-normal.woff2"
      fs.copyFileSync(file, path.join(base, file))
    }
    const asset = JSON.parse(fs.readFileSync("www/list.json"))[0].asset
    const data = fs.readFileSync("www/" + asset)
    process.chdir(base)
    for (let n of [10, 2]) fs.writeFileSync("../images/test " + n + ".jpg", data)
    fs.writeFileSync("../images/invalid.png", "damaged")
    fs.writeFileSync("../images/notes.md", "ignored")
    const first = await sync()
    assert.deepEqual(
      first.map((r) => r.filename),
      ["invalid.png", "test 2.jpg", "test 10.jpg"],
    )
    assert(first[0].error)
    assert.equal(first[1].a.implementation, "missing")
    assert.notEqual(first[1].id, first[2].id)
    const id = first[1].id
    fs.mkdirSync("notes")
    fs.writeFileSync("notes/" + id + ".json", JSON.stringify({ observation: "kept" }))
    fs.writeFileSync("../images/test 1.jpg", data)
    const second = await sync()
    assert.equal(second[2].id, id)
    assert.equal(second[2].observation, "kept")
    assert.equal(JSON.parse(fs.readFileSync("www/list.json")).length, 3)
    assert(fs.readFileSync("../images/test 2.jpg").equals(data))
    assert.equal(fs.readFileSync("../images/invalid.png", "utf8"), "damaged")
  } finally {
    process.chdir(here)
    if (path.dirname(tmp) === path.join(here, "review") && path.basename(tmp).startsWith("inventory-"))
      fs.rmSync(tmp, { recursive: true, force: true })
  }
})
