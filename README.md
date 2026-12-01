# Aidan Wedge — An ongoing ascent

A photographic, scroll-driven portfolio built with React, TypeScript, Vite, Tailwind CSS, GSAP/ScrollTrigger, Lenis, Motion, and React Router.

The moon is the visual destination and symbol of future work. A separate photographic moon layer dominates the responsive hero, moves independently as visitors scroll, and links to the closing horizon section. The crescent mark also appears in navigation, the footer, and favicon. `src/moon.css` contains the moon composition; `node scripts/preview-moon.mjs` checks its responsive bounds and horizon navigation.

## Run locally

Requires Node.js 22.12 or newer (Node.js 24 recommended).

```sh
npm install
npm run dev
```

On Windows PowerShell with script execution disabled, use `npm.cmd`.

```sh
npm run build
npm run preview
```

## Owner authentication

Visit `/admin` to sign in with a manually provisioned Cognito account. The current
public browser configuration is in `src/auth/config.ts`; `.env.example` documents
the two optional Vite overrides for another site. No AWS access keys or client
secret belong in the frontend. Vite environment values are included at build time.

The owner account must belong to the exact `Admins` group in the Ohio user pool.
Public self-registration must remain disabled in Cognito. The app uses Amplify
Auth with SRP, supports changing an administrator-issued temporary password on
first login, and verifies the access token's signature, issuer, application ID,
type, expiry, and group before showing the shared admin toolbar. Other signed-in
accounts see an access-denied message. Additional challenges such as MFA need UI
support before enabling them in this pool. Expired temporary passwords can be
reissued through the Cognito console; password recovery UI is deferred.

The toolbar is authentication-only. Content remains static and there are no
editing operations yet. Future backend writes must independently validate access
tokens and the `Admins` permission; frontend controls do not secure an API.
Group removal takes effect when a new token is issued or the existing token
expires (currently up to one hour). Browser sessions use Amplify's default local
storage, so sign out on shared devices. No tokens or passwords are logged or
rendered by the app.

On Netlify, use `npm run build`, publish `dist`, and allow the `public/_redirects`
SPA fallback to handle direct `/admin` visits. No OAuth callback URL is required
for this form-based login. This change does not provision or publish AWS/Netlify
resources.

With the dev/preview server running, `npm run test:auth` runs browser scenarios
against local Cognito and signing-key fixtures, including first-login password
change, session restoration, unauthorized accounts, tampered tokens, wrong client
IDs, and logout. These tests never call AWS. Separately verify the actual owner
login, password change, refresh, and logout locally without sharing credentials.

## Content

`src/data/content.ts` holds all verified content: 31 records, four collections, seven complete essays, the complete Lore narrative, media, contact details, legacy aliases, and original homepage photographs. `research/CONTENT-AUDIT.md` documents the crawl of all 38 original sitemap URLs, each migrated title and relationship, original sources, and known media limitations.

Add a project to `projects` with a unique `id`, `slug`, `title`, `type`, `category`, `sourceUrl`, `blocks`, and `media`. Optional fields include a local `cover`, verified `date`/`displayDate`, `description`, `excerpt`, `parent`, `children`, and `related`. Collections use `type: 'collection'` and a `children` array of canonical project slugs. Add both sides of a parent/child relationship. Put optimized local images in `public/media/`. Keep original work and new environmental artwork distinct.

Supported content blocks: paragraphs, headings, quotes, poetry, images, YouTube or file videos, and links. Writing uses a readable editorial layout; films use a cinematic player; collections share a reusable list. New media types can extend the union and renderer without changing the project routes.

Original paths redirect to canonical project pages. `/bio` opens About, `/trailers` opens Rollout, and `/writings` opens Scripture. Unknown routes offer a return home.

## Motion and accessibility

The homepage combines a photographic environment, drifting clouds, scroll parallax, a drawn journey, masked text reveals, and previews accessible by hover or keyboard focus. The work index gives direct access to all content. Native touch scrolling remains enabled. Reduced-motion preferences disable Lenis, parallax, entrance choreography, and ambient motion. Videos load only after a play action and always have an original-provider link. QuickTime files may require the original-file link depending on browser codec support.

No licensed Suisse Int’l files were supplied. The site self-hosts Inter under its OFL license in `public/fonts/`.

## Verification

`npm run build` runs strict TypeScript checks and a production build. With the dev or preview server running, run `npm run test:browser`. It uses an installed Chrome through Playwright and checks all 31 project routes, migrated writing, relationships, collections, index filters, legacy redirects, media controls and fallback links, contact details, mobile navigation, reduced motion, and responsive overflow at four sizes. Set `TEST_URL` to test a different server. Reports and screenshots are saved to the ignored `.artifacts/` directory.

`node scripts/screenshots.mjs` captures desktop/mobile screenshots against the dev server. Screenshots of the long homepage need scrolling to trigger its intentional section reveals.

## Hosting

The Sites identity and static output directory are recorded in `.openai/hosting.json`. The existing aidanwedge.com production site and domain configuration are unchanged. Sites publication uses the separate private redesign site, with the source synchronized and a matching build archive.
