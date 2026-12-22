import { sync } from "./sync.mjs"
import { createServer } from "node:http"
import fs from "node:fs"
import path from "node:path"
await sync()
const base = path.resolve("www") + path.sep
const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  json: "application/json",
  woff2: "font/woff2",
  jpeg: "image/jpeg",
  webp: "image/webp",
  png: "image/png",
  gif: "image/gif",
  avif: "image/avif",
}
const port = Number(process.env.LAB_PORT || 5188)
const address = "http://localhost:" + port + "/"
const server = createServer((req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, "http://localhost").pathname)
    const file = fs.realpathSync(path.resolve(base, "." + (url === "/" ? "/index.html" : url)))
    const type = types[path.extname(file).slice(1)]
    if (!file.startsWith(base) || !type || !fs.statSync(file).isFile()) throw Error()
    res.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    })
    fs.createReadStream(file).pipe(res)
  } catch {
    res.writeHead(404).end()
  }
})

server.once("error", async (error) => {
  if (error.code === "EADDRINUSE") {
    // A second terminal may be starting the same lab. Leave the listener alone.
    try {
      const response = await fetch(address + "room.js", {
        redirect: "error",
        signal: AbortSignal.timeout(1500),
      })
      if (response.ok && (await response.text()) === fs.readFileSync("www/room.js", "utf8")) {
        console.log("Art Direction Lab is already running. Open " + address)
        return
      }
    } catch {
      // An occupied port need not be an HTTP server.
    }
    console.error("Port " + port + " is in use. Set LAB_PORT to an unused port and retry.")
  } else {
    console.error(error.message)
  }
  process.exitCode = 1
})
server.listen(port, "localhost", () => console.log("Exhibition at " + address))
