# Original-site content audit

Verified against **https://aidanwedge.com/** on **November 21, 2026**.

## Coverage and method

The original site runs on Cargo 3. Ordinary server requests return both rendered HTML and `window.__PRELOADED_STATE__`, including original page content, media metadata, and collection structure. `crawl.py` followed every accessible internal link and Cargo set. The public XML sitemap was checked separately; this discovered the unlinked **Render** page. All 38 sitemap URLs were inspected, plus the `/home-page` homepage alias. No password-protected public project was encountered.

Sources and evidence:

- [Original homepage](https://aidanwedge.com/)
- [Original sitemap](https://aidanwedge.com/sitemap.xml)
- `research/crawl.json`: crawl results and original HTML content for 38 link-discovered URLs.
- `research/raw/*.json`: complete original Cargo snapshots, including the separately retrieved `render.json`.
- `research/sitemap.xml`: sitemap snapshot.
- `research/film-oembed.json`: original film's public YouTube metadata.
- The otherwise untitled direct Micros embed `syx1wacEu8U` was verified as **Coyote** through YouTube's public oEmbed endpoint.

The migrated content is in **`src/data/content.ts`**, separate from all UI. It contains **31 records**, including **4 collections**. Original prose, spelling, capitalization, and punctuation have been retained. Whitespace and HTML presentation styles have been normalized into reusable blocks. No project descriptions, dates, credentials, or credits have been invented.

## Structure and relationships

**Death of the Western Icon** is the main film. **Rollout** and **Lore** are supporting material associated with that film, rather than unrelated films. This relationship is visible in the nested original navigation and confirmed by their content.

**Micros** is a collection of seven videos. **Scripture** is a collection of seven dated written pieces. **Clients** is an additional publicly accessible collaboration collection, exposed through the Cargo **People** set. **Render** is an unlinked page containing eight vertical video files, with no curatorial text or individual project titles.

### Death of the Western Icon

- [Original film page](https://aidanwedge.com/death-of-the-western-icon)
- Original credit: **A Film by Aidan Wedge**
- Original accompaniment text: **Accompanied by UST/Wax - The Truth (Electronic)**
- [Original film](https://www.youtube.com/watch?v=lIWeb_kX9N0)
- Original title image and YouTube cover are preserved in the source evidence; the local project cover is downloaded from the verified film's YouTube thumbnail.
- No release date, runtime, synopsis, awards, or additional credits were supplied on the page; none were invented.

### Rollout

[Original Rollout page](https://aidanwedge.com/rollout) links to these eight video pages, in this order:

| Title | YouTube ID | Original page |
| --- | --- | --- |
| Retrospective | `Z4yuKsRue5Y` | `/retrospective-1` |
| The Gift of Fire | `XELduVFuoCI` | `/the-gift-of-fire-1` |
| The Divine Punishment | `fNb1eDsuGVI` | `/the-divine-punishment-1` |
| Pandora’s Box | `uWrRDUCNkSw` | `/pandora’s-box-1` |
| The Release of Evil | `HjUpJubyGnQ` | `/the-release-of-evil-1` |
| The Allegory of the Cave | `_b3knbD17o0` | `/the-allegory-of-the-cave-1` |
| As Above, So Below | `UckkixGHsXo` | `/as-above,-so-below` |
| The Last Real Rockstar | `4o26m1Wr22M` | `/the-last-real-rockstar` |

Every original caption is migrated in full. The Cargo **Trailers** set at `/trailers-1` duplicates this collection. Another public **Trailers** set at `/trailers` contains seven older/direct MP4 versions of the first seven films. These duplicate versions are preserved as alternate sources in each project's `media` array. They are not presented as seven extra invented works.

Original direct-video paths use `/retrospective`, `/the-gift-of-fire`, `/the-divine-punishment`, `/pandora’s-box`, `/the-release-of-evil`, `/the-allegory-of-the-cave`, and `/as-above,-so-below-(good-evil)`. `legacyAliases` maps those URLs and the `-1` URLs to the canonical migrated works.

### Lore

[Original Lore page](https://aidanwedge.com/lore) contains a complete written narrative organized under **1945, 1994, 1995, 2020, 2025, Present Day**. The text connects Kurt Cobain, Prometheus, Pandora, the internet, and the allegory of the cave to the main film. Every section is migrated as heading and paragraph blocks. Dates here belong to the narrative, not to project publication metadata.

### Micros

[Original Micros page](https://aidanwedge.com/micros) embeds these seven videos, in this order:

| Title | YouTube ID |
| --- | --- |
| Perfect Blue | `OY1_T04u2C0` |
| Coil | `0U78ugbtjnw` |
| Coyote | `syx1wacEu8U` |
| Spark | `pw1Tev7JoVA` |
| Doppler | `sNmkEG7BXPo` |
| Harder To Reach Than God | `U3sfjyyGk8A` |
| Caustic | `o7JR8y4c9Ic` |

Cargo's media inventory contains two metadata entries for Perfect Blue; the rendered page embeds it once. The migration preserves one distinct work. Coyote appears as a direct `src` instead of a Cargo media hash and was independently verified. No descriptions or publication dates were supplied for these videos.

### Scripture

[Original Scripture page](https://aidanwedge.com/scripture) links to seven complete written pieces. Dates below are the **publication dates displayed in Scripture**, not the pages' later Cargo modification dates.

| Title | Published | Original slug |
| --- | --- | --- |
| The Other Side of Embarrassment | 2026-11-11 | `other-side-of-embarrassment` |
| The Want to Be Wanted | 2026-09-24 | `the-want-to-be-wanted` |
| Copy, Paste, Consume | 2026-08-22 | `copy-paste-consume` |
| Burger Music Stifles | 2026-07-12 | `burger-music-stifles` |
| The Over-Optimization of Everything | 2026-06-14 | `the-over-optimization-of-everything` |
| The Future of Art: Metaphysics | 2026-05-24 | `the-future-of-art-metaphysics` |
| Monoculture Exists, and Always Will | 2026-05-11 | `monoculture-exists,-and-always-will` |

All seven complete texts are migrated, including the verse/opening dialogue within **The Want to Be Wanted**, section markers in **The Other Side of Embarrassment**, and the original opening lines/subtitles **Authenticity, Intention, and Meaning.** and **Dynamicity**. Empty anchor elements linking to the author's Substack were converted into visible link blocks. The original site's `/writings` Cargo set is an alias of Scripture.

### Clients / People

[Original Clients page](https://aidanwedge.com/clients) contains two collaborations:

- **Lior Iliaev**: [original page](https://aidanwedge.com/lior-iliaev), video `PeoyboJKsRo`. Original credits: **Directed by Lior Iliaev / Shot/Edited by Aidan Wedge**. Original date range: **November 2024 - July 2025**.
- **First Class Fest**: [original page](https://aidanwedge.com/first-class-fest), video `3SSYJNQXaN8`. Original date: **October 2024**. The page supplies no further description or role credit.

The original Cargo set `/people` exposes these pages. It is mapped to the Clients collection without inventing additional people or work.

### Render

[Original Render page](https://aidanwedge.com/render) contains eight vertical video embeds with these original file labels:

1. `ceru.mp4`
2. `without.mov`
3. `tk1.mov`
4. `test3_1.mp4`
5. `lockedin22.mp4`
6. `color.mov`
7. `test-1.mov`
8. `terminal-1.mov`

All eight verified media URLs are retained in order. The page provides no individual titles or descriptions, so the migration uses the original filenames. Available original posters for the hash-based video files are retained. The unused older duplicate `terminal-1.mov` media inventory entry is retained in the raw evidence, rather than fabricated as a ninth rendered work.

## Bio, external links, and contact

[Original bio](https://aidanwedge.com/bio):

> Born in Moorseville, North Carolina.
> Currently lives and works out of the Toronto area.
> Writer, Director, Filmmaker.
> Silent Film, Visual Allegory, Performance Lecture.

The original spelling **Moorseville** has been retained. Software proficiency and the complete artist statement are preserved in `site.bio` and `site.quote`. The original portrait is downloaded as `public/media/aidan-wedge.jpg`.

- Email: **crackshotdude007@gmail.com**
- [Instagram](https://www.instagram.com/crackshotdude007/)
- [Substack](https://substack.com/@crackshotdude007)
- [YouTube channel](https://www.youtube.com/@crackshotdude007) (verified through video oEmbed metadata)

## Assets and limitations

- 18 local YouTube covers, one original portrait, and five original rotating homepage photographs are preserved under `public/media/`.
- The five original homepage files were served as PNG despite the local JPG extension, then correctly encoded as optimized JPEGs without changing their composition.
- All project images are actual original works or verified thumbnail images. Any new sky artwork belongs to the redesigned environment, not to Aidan's portfolio inventory.
- The **Harder To Reach Than God** cover is only available at YouTube's 480×360 `hqdefault` size; a 1280×720 maximum-resolution image returned 404. No higher-resolution cover was invented.
- YouTube videos and original Cargo media remain remotely hosted. Their availability and embedding permissions are controlled by their providers. Original media URLs are preserved for fallback links.
- Some Render files use QuickTime `.mov`. Playback depends on browser codec support. Preserve a direct original-file link alongside the player.
- No accessible text was missing from the crawl. Unknown facts such as release dates, runtimes, film descriptions, and credits remain absent rather than inferred from upload timestamps or filenames.
