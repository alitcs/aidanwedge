import { test, mock } from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import fs from "node:fs"
import pg from "pg"
import { newDb } from "pg-mem"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { entry } from "../web/model"
import { change, page } from "../server/catalogue"
test("Postgres queries and S3 command contract with local doubles", async () => {
  const database = newDb()
  const { Pool } = database.adapters.createPg()
  pg.Pool = Pool
  fs.mkdirSync(".artifacts", { recursive: true })
  process.env.DATA_DIR = fs.mkdtempSync(".artifacts/adapter-")
  process.env.PGHOST = "offline.invalid"
  process.env.PG_CA = "package.json"
  process.env.MEDIA_BUCKET = "offline-fixture"
  process.env.AWS_REGION = "ca-central-1"
  process.env.APP_ORIGIN = "https://example.test"
  process.env.COGNITO_DOMAIN = "https://example.test"
  process.env.COGNITO_CLIENT_ID = "example"
  process.env.COGNITO_POOL_ID = "ca-central-1_Example"
  const store = await import("../server/storage")
  const data = entry.parse({ id: randomUUID(), slug: "test", title: "TEST FIXTURE", kind: "Film" })
  await store.update((s, append) => change(s, append, { data, action: "publish", rev: 0 }, "fixture"))
  assert.equal(page(await store.load(), "/work/test").current?.id, data.id)
  assert.equal((await store.history(data.id)).length, 1)
  await store.putSession("fixture", { editor: true }, Date.now() + 10000)
  assert.equal((await store.session("fixture", true)).editor, true)
  assert.equal(await store.session("fixture"), null)
  await store.putSession("expired", { editor: true }, Date.now() - 10)
  assert.equal(await store.session("expired"), null)
  const send = mock.method(S3Client.prototype, "send", async (command: PutObjectCommand) => {
    assert.equal(command.input.Bucket, "offline-fixture")
    assert.equal(command.input.Key, "media/test.webp")
    assert.equal(command.input.ContentType, "image/webp")
  })
  const media = await import("../server/media")
  fs.copyFileSync("public/media/proof.webp", process.env.DATA_DIR + "/media/test.webp")
  await media.store("test.webp")
  assert.equal(send.mock.callCount(), 1)
  await store.close()
})
