import { test } from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { spawnSync } from "node:child_process"
import { blank, entry, block, sequence, problem, youtube, type Entry } from "../web/model"
import { change, page } from "../server/catalogue"
import { CognitoJwtVerifier } from "aws-jwt-verify"
import { generateKeyPair, exportJWK, SignJWT } from "jose"
const draft = (title = "Test fixture") =>
  entry.parse({ id: randomUUID(), slug: "fixture", kind: "Writing", title })
test("published projection, retries, conflicts, old slugs and withdrawal", () => {
  const s = blank(),
    data = draft()
  const apply = (rev: number, action: "save" | "publish" | "unpublish", e: Entry) =>
    change(s, () => {}, { rev, action, data: e }, "test")
  assert.equal(page(s, "/").items.length, 0)
  apply(0, "save", data)
  assert.equal(page(s, "/").items.length, 0)
  apply(1, "publish", data)
  assert.throws(() => apply(1, "publish", data), /newer revision/)
  assert.equal(page(s, "/").feature, data.id)
  assert.throws(() => apply(0, "save", draft()), /taken/)
  const edit = { ...data, title: "SECRET", slug: "next", order: 0 }
  apply(2, "save", edit)
  assert.equal(JSON.stringify(page(s, "/")).includes("SECRET"), false)
  apply(3, "publish", edit)
  assert.equal(s.aliases["/work/fixture"], data.id)
  apply(4, "unpublish", edit)
  assert.equal(page(s, "/work/next").current, undefined)
})
test("deterministic trail and missing assets", () => {
  const all = Array.from({ length: 150 }, () => draft("Long ".repeat(55)))
  assert.equal(sequence(all, all[117].id)[0], all[117])
  assert.equal(new Set(sequence(all, all[117].id)).size, 150)
  assert.equal(sequence([], "").length, 0)
  assert.match(problem({ ...draft(), blocks: [block.parse({ type: "Image" })] }) || "", /image/)
  const missing = { ...draft(), poster: "/files/" + randomUUID() + ".webp" }
  assert.throws(
    () => change(blank(), () => {}, { action: "publish", data: missing, rev: 0 }, "test"),
    /incomplete/,
  )
  assert.equal(youtube("https://evil.example/embed/lIWeb_kX9N0"), undefined)
  assert.equal(block.safeParse({ type: "Link", url: "javascript:alert(1)" }).success, false)
})
test("Cognito verifier rejects invalid issuer, audience, token use and expiry using offline signed fixtures", async () => {
  const userPoolId = "ca-central-1_Example"
  const verifier = CognitoJwtVerifier.create({ userPoolId, clientId: "example", tokenUse: "id" })
  const pair = await generateKeyPair("RS256")
  verifier.cacheJwks({
    keys: [{ ...(await exportJWK(pair.publicKey)), kid: "fixture", alg: "RS256", kty: "RSA" }],
  })
  const token = (values: Record<string, unknown>) =>
    new SignJWT({
      iss: "https://cognito-idp.ca-central-1.amazonaws.com/" + userPoolId,
      aud: "example",
      sub: "fixture",
      token_use: "id",
      exp: Math.ceil(Date.now() / 1000) + 500,
      ...values,
    })
      .setProtectedHeader({ kid: "fixture", alg: "RS256" })
      .sign(pair.privateKey)
  await verifier.verify(await token({}))
  for (const v of [
    { iss: "https://invalid.example" },
    { aud: "different" },
    { token_use: "access" },
    { exp: 1 },
  ])
    await assert.rejects(verifier.verify(await token(v)))
})
test("production rejects local startup without settings", () => {
  const r = spawnSync(process.execPath, ["--import", "tsx", "server/main.tsx", "--local"], {
    env: { ...process.env, PGHOST: "", NODE_ENV: "production" },
    timeout: 18000,
  })
  assert.equal(r.status, 1)
  assert.match(r.stderr.toString(), /Production requires|Configure HTTPS/)
})
