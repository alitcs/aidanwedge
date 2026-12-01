import { chromium, expect } from "@playwright/test";
import { generateKeyPair, exportJWK, SignJWT } from "jose";

// Local Cognito fixtures exercise the UI and token verification without accounts,
// passwords, or writes to AWS. Real owner login is a separate manual check.
const base = process.env.TEST_URL || "http://127.0.0.1:5173";
const pool = "us-east-2_RnEvB2Ok9";
const client = "22t4u850g7ascsmm95j3tjr2fg";
const issuer = `https://cognito-idp.us-east-2.amazonaws.com/${pool}`;
const { publicKey, privateKey } = await generateKeyPair("RS256");
const jwk = { ...await exportJWK(publicKey), kid: "auth-test", use: "sig", alg: "RS256" };
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
let checks = 0;

async function tokens(groups = ["Admins"], overrides = {}) {
  const common = { sub: "11111111-1111-4111-8111-111111111111", auth_time: Math.floor(Date.now() / 1000) };
  const sign = (claims) => new SignJWT({ ...common, ...claims })
    .setProtectedHeader({ alg: "RS256", kid: jwk.kid })
    .setIssuer(issuer).setIssuedAt().setExpirationTime(claims.exp ?? "1h").sign(privateKey);
  return {
    AccessToken: await sign({ username: "owner", client_id: client, token_use: "access", "cognito:groups": groups, ...overrides }),
    IdToken: await sign({ "cognito:username": "owner", email: "owner@example.test", aud: client, token_use: "id" }),
    RefreshToken: "local-test-refresh-token",
    ExpiresIn: 3600,
    TokenType: "Bearer",
  };
}

async function setup({ groups, overrides, reject = false, challenge = false, keysUnavailable = false } = {}) {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  const fixture = await tokens(groups, overrides);
  const requests = [];
  await context.route("https://cognito-idp.us-east-2.amazonaws.com/**", async (route) => {
    const request = route.request();
    requests.push(request.url());
    if (request.url().endsWith("/.well-known/jwks.json")) {
      if (keysUnavailable) return route.fulfill({ status: 503, json: {} });
      return route.fulfill({ json: { keys: [jwk] } });
    }
    const operation = request.headers()["x-amz-target"]?.split(".").at(-1);
    if (reject && operation === "InitiateAuth") {
      return route.fulfill({ status: 400, json: { __type: "NotAuthorizedException", message: "Incorrect username or password." } });
    }
    if (challenge && operation === "InitiateAuth") {
      return route.fulfill({ json: { ChallengeName: "NEW_PASSWORD_REQUIRED", Session: "local-test-challenge", ChallengeParameters: {
        USER_ID_FOR_SRP: "owner", userAttributes: JSON.stringify({ email: "owner@example.test" }), requiredAttributes: "[]",
      } } });
    }
    if (operation === "InitiateAuth" || operation === "RespondToAuthChallenge" || operation === "GetTokensFromRefreshToken") {
      return route.fulfill({ json: { AuthenticationResult: fixture } });
    }
    if (operation === "RevokeToken") return route.fulfill({ json: {} });
    throw new Error(`Unexpected Cognito operation: ${operation}`);
  });
  return { context, page, fixture, requests };
}

async function login(page) {
  await page.goto(`${base}/admin`);
  await page.getByLabel("Email address", { exact: true }).fill("owner@example.test");
  await page.getByLabel("Password", { exact: true }).fill("Temporary-test-123!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

try {
  const visitor = await setup();
  await visitor.page.goto(`${base}/index`);
  await expect(visitor.page.locator(".work-row")).toHaveCount(31);
  await expect(visitor.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  expect(visitor.requests).toEqual([]);
  await visitor.page.goto(`${base}/admin`);
  await expect(visitor.page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  expect(await visitor.page.getByRole("button", { name: /sign up/i }).count()).toBe(0);
  await visitor.context.close();
  checks++;

  const admin = await setup({ challenge: true });
  await login(admin.page);
  await expect(admin.page.getByRole("heading", { name: "Choose your new password" })).toBeVisible();
  await admin.page.getByLabel("New password", { exact: true }).fill("Permanent-test-123!");
  await admin.page.getByLabel("Confirm new password", { exact: true }).fill("Mismatch-test-123!");
  await admin.page.getByRole("button", { name: "Set password and sign in" }).click();
  await expect(admin.page.getByRole("alert")).toContainText("don’t match");
  await admin.page.getByLabel("Confirm new password", { exact: true }).fill("Permanent-test-123!");
  await admin.page.getByRole("button", { name: "Set password and sign in" }).click();
  await expect(admin.page.getByRole("heading", { name: "Admin mode is active" })).toBeVisible();
  await admin.page.getByRole("link", { name: "Browse the work" }).click();
  await expect(admin.page).toHaveURL(`${base}/index`);
  await expect(admin.page.getByRole("complementary", { name: "Administrator controls" })).toBeVisible();
  await admin.page.reload();
  await expect(admin.page.getByRole("complementary", { name: "Administrator controls" })).toBeVisible();
  const otherTab = await admin.context.newPage();
  await otherTab.goto(`${base}/admin`);
  await expect(otherTab.getByRole("heading", { name: "Admin mode is active" })).toBeVisible();
  await admin.page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(admin.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  await expect(otherTab.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await admin.page.reload();
  await expect(admin.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  await admin.context.close();
  checks++;

  const viewer = await setup({ groups: [] });
  await login(viewer.page);
  await expect(viewer.page.getByRole("heading", { name: "Admin access required" })).toBeVisible();
  await expect(viewer.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  await viewer.context.close();
  checks++;

  const wrongClient = await setup({ overrides: { client_id: "another-website" } });
  await login(wrongClient.page);
  await expect(wrongClient.page.getByRole("heading", { name: "Session could not be verified" })).toBeVisible();
  await expect(wrongClient.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  await wrongClient.context.close();
  checks++;

  for (const options of [
    { overrides: { exp: Math.floor(Date.now() / 1000) - 60 } },
    { keysUnavailable: true },
  ]) {
    const invalid = await setup(options);
    await login(invalid.page);
    await expect(invalid.page.getByRole("heading", { name: "Session could not be verified" })).toBeVisible();
    await expect(invalid.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
    await invalid.context.close();
    checks++;
  }

  const forged = await setup();
  await login(forged.page);
  await expect(forged.page.getByRole("heading", { name: "Admin mode is active" })).toBeVisible();
  await forged.page.evaluate(({ clientId }) => {
    const key = Object.keys(localStorage).find((key) =>
      key.startsWith(`CognitoIdentityServiceProvider.${clientId}.`) && key.endsWith(".accessToken"));
    const token = localStorage.getItem(key);
    const [header, payload, signature] = token.split(".");
    const claims = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    claims["cognito:groups"] = ["Admins", "Forged"];
    const changed = btoa(JSON.stringify(claims)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
    localStorage.setItem(key, `${header}.${changed}.${signature}`);
  }, { clientId: client });
  await forged.page.reload();
  await expect(forged.page.getByRole("heading", { name: "Session could not be verified" })).toBeVisible();
  await expect(forged.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  await forged.context.close();
  checks++;

  const rejected = await setup({ reject: true });
  await login(rejected.page);
  await expect(rejected.page.getByRole("alert")).toContainText("Unable to sign in");
  await expect(rejected.page.getByRole("complementary", { name: "Administrator controls" })).toHaveCount(0);
  await rejected.page.setViewportSize({ width: 375, height: 812 });
  expect(await rejected.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await rejected.context.close();
  checks++;

  expect(errors).toEqual([]);
  console.log(`Passed ${checks} authentication browser scenarios (mock Cognito; no AWS requests).`);
} finally {
  await browser.close();
}
