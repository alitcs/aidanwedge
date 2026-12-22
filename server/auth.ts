import * as oidc from "openid-client"
import { CognitoJwtVerifier } from "aws-jwt-verify"
import { randomBytes, createHash } from "node:crypto"
import type { Express, Request, Response, NextFunction } from "express"
import { putSession, session } from "./storage"
import { Failure } from "./catalogue"
const env = process.env
export const port = Number(env.PORT || 5173)
export const local = process.argv.includes("--local") && env.NODE_ENV !== "production"
export const origin = local ? "http://127.0.0.1:" + port : env.APP_ORIGIN || ""
const client = env.COGNITO_CLIENT_ID || ""
const domain = env.COGNITO_DOMAIN || ""
const pool = env.COGNITO_POOL_ID || ""
const callback = origin + "/auth/callback"
if (
  !local &&
  (!client ||
    !pool ||
    !/^https:\/\/[\w.-]+$/.test(domain) ||
    !/^https:\/\/[\w.-]+$/.test(origin) ||
    process.argv.includes("--local"))
)
  throw Error("Configure HTTPS origin and Cognito. Local access is development only.")
const verifier = local
  ? null
  : CognitoJwtVerifier.create({ userPoolId: pool, tokenUse: "id", clientId: client })
const random = () => randomBytes(32).toString("hex")
const hash = (id: string) => createHash("sha256").update(id).digest("hex")
const cookie = local ? "studio" : "__Host-studio"
const options = { httpOnly: true, sameSite: "lax" as const, secure: !local, path: "/" }
const key = (req: Request) =>
  hash(
    req.headers.cookie
      ?.split("; ")
      .find((x) => x.startsWith(cookie + "="))
      ?.slice(cookie.length + 1) || "",
  )
export async function identity(req: Request) {
  const x = await session(key(req))
  return x?.actor ? x : null
}
export async function protect(req: Request, res: Response, next: NextFunction) {
  const user = await identity(req)
  if (!user) throw new Failure("Session expired. Sign in in another tab, then retry.", 401)
  if (!user.editor) throw new Failure("Editor membership required.", 403)
  res.locals.actor = user.actor
  next()
}
export function auth(app: Express) {
  app.use((req, res, next) => {
    if (local && (req.headers.host !== new URL(origin).host || req.socket.remoteAddress !== "127.0.0.1"))
      return res.sendStatus(403)
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("Origin") !== origin)
      return res.sendStatus(403)
    if (/^\/(admin|auth|api|preview)/.test(req.path))
      res.set({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" })
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-src 'self' https://www.youtube-nocookie.com; img-src 'self' data: https://freight.cargo.site https://i.ytimg.com; media-src 'self' https://freight.cargo.site; object-src 'none'; base-uri 'none'; frame-ancestors 'self'",
    })
    next()
  })
  const begin = async (req: Request, res: Response, data: object, ttl: number) => {
    await session(key(req), true)
    const id = random()
    await putSession(hash(id), data, Date.now() + ttl)
    res.cookie(cookie, id, { ...options, maxAge: ttl })
  }
  const login = async (
    req: Request,
    res: Response,
    actor: string,
    editor: boolean,
    expiry = Date.now() + 3600000,
  ) => {
    const ttl = Math.min(
      expiry - Date.now(),
      local && env.TEST_SESSION_MS ? Number(env.TEST_SESSION_MS) : 3600000,
    )
    if (ttl <= 0) throw new Failure("Login expired", 401)
    await begin(req, res, { actor, editor }, ttl)
    res.redirect(303, "/admin")
  }
  app.get("/api/session", async (req, res) => {
    const u = await identity(req)
    res.json({ local, signedIn: !!u, editor: !!u?.editor })
  })
  app.post("/auth/login", async (req, res) => {
    if (local)
      return login(
        req,
        res,
        req.query.role === "viewer" ? "local-viewer" : "local-editor",
        req.query.role !== "viewer",
      )
    const verifier = oidc.randomPKCECodeVerifier(),
      state = random(),
      nonce = random()
    await begin(req, res, { state, nonce, verifier }, 600000)
    const params = new URLSearchParams({
      client_id: client,
      response_type: "code",
      scope: "openid email",
      redirect_uri: callback,
      code_challenge_method: "S256",
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      state,
      nonce,
    })
    res.redirect(303, domain + "/oauth2/authorize?" + params)
  })
  app.get("/auth/callback", async (req, res) => {
    const flow = await session(key(req), true)
    if (!flow?.state || req.query.state !== flow.state || !verifier)
      throw new Failure("Invalid or expired sign-in. Start again at /admin.", 400)
    try {
      const issuer = "https://cognito-idp." + pool.split("_")[0] + ".amazonaws.com/" + pool
      const config = new oidc.Configuration(
        {
          issuer,
          token_endpoint: domain + "/oauth2/token",
          jwks_uri: issuer + "/.well-known/jwks.json",
          authorization_endpoint: domain + "/oauth2/authorize",
        },
        client,
        { token_endpoint_auth_method: "none" },
        oidc.None(),
      )
      const tokens = await oidc.authorizationCodeGrant(config, new URL(req.originalUrl, origin), {
        pkceCodeVerifier: flow.verifier,
        expectedState: flow.state,
        expectedNonce: flow.nonce,
        idTokenExpected: true,
      })
      const claims = await verifier.verify(tokens.id_token!)
      if (claims.nonce !== flow.nonce) throw Error()
      await login(
        req,
        res,
        claims.sub,
        claims["cognito:groups"]?.includes("editors") === true,
        claims.exp * 1000,
      )
    } catch {
      throw new Failure("Sign-in failed. Try again at /admin.", 401)
    }
  })
  app.post("/auth/logout", async (req, res) => {
    await session(key(req), true)
    res.clearCookie(cookie, options)
    res.redirect(
      303,
      local
        ? "/admin"
        : domain + "/logout?" + new URLSearchParams({ client_id: client, logout_uri: origin + "/admin" }),
    )
  })
}
