# Migration ledger · 22 December 2026

The [old site](https://aidanwedge.com/) and [its sitemap](https://aidanwedge.com/sitemap.xml) were read with ordinary public requests. The sitemap listed 38 addresses. The name link added /home-page. Following Cargo pages, sets and links found 39 distinct source addresses and no further public pages. /rss returned 404. No server edits were made.

| Measure | Local result |
| --- | ---: |
| Source pages captured and mapped | 39 |
| Desktop DOM visits / phone DOM visits | 39 / 7 |
| Editable records from the import | 41 |
| Canonical or single-hop legacy URL checks including trailing slashes | 39 / 39 |
| Authored video positions retained | 33 / 33 |
| Cargo originals downloaded and duration-checked H.264 derivatives | 15 / 15 |
| Cargo derivatives with playback advancement in Chromium | 15 / 15 |
| YouTube players with observed playback in the longer probe | 12 / 18 |
| Unresolved YouTube playback cases | 6 |
| Approved exclusions | 0 |
| Owner approvals or live imports | 0 |

[Source map](../seed/manifest.json) lists each URL, original page ID, body hash, content fingerprint, title and metadata, outgoing links, media references, Cargo inventory, set children and destination. [Editable input](../seed/entries.json) holds normalized blocks. The private local transfer manifest records sizes, dimensions, durations and generated filenames. The local reconciliation file is .artifacts/reconciliation.json. The full database, raw HTML, recordings and transfer files remain outside the served tree and Git.

## Editorial decisions

- Root, /home-page and the desktop navigation component share the home destination. Settings hold public contact links and five old sky images in source inventory order. The Cargo wallpaper used automatic shuffled playback. The new gallery on Bio shows all five, without autoplay. Aidan’s published portrait and original spelling of “Moorseville” remain. The Cargo navigation splits the last letter of Icon across an anchor boundary. The complete visible word was retained.
- Death of the Western Icon uses the original thumb-Large.jpg stage image. The original YouTube cover remains in public/media, with the player, authorship and UST/Wax credit retained. No invented film date or running time was added.
- Rollout and /trailers-1 share the eight-chapter editorial order. Cargo bySort for /trailers runs from As Above, So Below back to Retrospective. Those seven MP4 pages have separate records and a direct-link collection. Each points to the related YouTube chapter. Matching descriptions establish no equivalence of edits. The two Finalfinal.mp4 URLs use distinct keys.
- Micros has seven positions, with the direct Coyote embed third. Two Perfect Blue inventory references correspond to one displayed slot. Render has eight positions. Its repeated terminal-1.mov inventory reference is documented and the active hash is retained. Its filenames label the files. They are not new project titles.
- /writings maps to Scripture, /people maps to Clients. Each matches the relevant public index by sort order. Clients, its two collaborations, Render and the older cuts retain direct access outside the main trail and index. Scripture’s two shorter labels remain distinct from full titles. The two empty Substack anchors are made visible at their original positions. Historical Lore milestones stay in the story.
- The short legacy file URLs returned 400 on this network. The Cargo /t/original/ form from the sitemap served all 15 originals, totaling 1,745,270,183 bytes. Original and resolved URLs stay in the manifest. Seven horizontal chapter cuts and eight vertical Render files, including five MOVs, have separate generated posters and MP4s. Access to public source assets does not confer launch permission. No new transcripts or captions were invented.

## Unresolved external playback

The longer browser probe observed progress in the main film, Fire, Zeus, Pandora, Baphomet, Rockstar, Perfect Blue, Coil, Coyote, Spark, Harder To Reach Than God and Caustic. The following results describe this test environment only.

| Work | YouTube ID | Observation |
| --- | --- | --- |
| Retrospective | Z4yuKsRue5Y | YouTube age restriction |
| The Release of Evil | HjUpJubyGnQ | Provider reported unavailable |
| The Allegory of the Cave | _b3knbD17o0 | Provider reported unavailable |
| Doppler | sNmkEG7BXPo | Provider reported unavailable |
| Lior Iliaev | PeoyboJKsRo | Provider reported unavailable |
| First Class Fest | 3SSYJNQXaN8 | Provider reported unavailable |

Every provider ID and direct watch link remains. Confirm availability, authorship, age and embedding settings with the account owner on the intended domain. Do not substitute older cuts without editorial review. No separate authored caption tracks were found in the supplied page markup. Check provider captions at cutover.

## Repeat and reconcile

1. From the application root run `npm run discover` and `npm run discover:browser`. Allow rate limiting. After a network interruption use `node scripts/discover.mjs --resume` for missing captures only. The browser inventory defers media and third-party iframes. Cargo assets that failed in the browser transport were read through Node and supplied to the same page. The final 46 visits rendered with no forced opacity. Provider and hosted playback were probed separately.
2. Back up the current seed and database. Run `npm run map` to rebuild normalized records from fresh page bodies. Inspect the changed rows and reconcile any new pages, source IDs, titles, gallery assets, dates, navigation or relationships. The mapper uses the earlier verified curated index in src/data/content.ts for explicit labels, source mappings, stills and media transfer URLs. Review any drift before accepting the new seed. Unknown destinations stop mapping.
3. Run `npm run transfer` for local derivatives. Review .local-data/media/transfer.json. Originals remain private. Run `npm run migrate`, review proposed additions, changes and conflicts, then `npm run seed` locally. An identical run should report 41 unchanged. Edited records with changed sources are held for manual comparison. No absence triggers automatic deletion.
4. With Node running, use `npm run reconcile` for aliases, normalized prose, credit text, relevant emphasis and links, set and index order, canonical tags, media sequences and local asset responses. The checks are programmatic comparisons, not client sign-off. Review original metadata and media exceptions in the manifest. Use `npm run test:public` for pages, layouts and playback, followed by `npm run test:providers` for longer YouTube checks. Keep the report from the latter. Immediate playback at 1.2 seconds varies.
5. For rollback, preserve a separate database and media backup. Stop editing, run `npm run rollback` against the same DATA_DIR, inspect the previous publication and re-import as needed. Later catalog changes block rollback to prevent accidental loss. The rollback keeps the immutable history and asset store. Staging, approval of late differences, rights review and final production transfer remain owner actions.
