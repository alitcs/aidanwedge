# Sky art direction and generated assets

## Current composition: the moon as the future

The client’s revision makes the moon a principal subject and symbol of Aidan’s future work. The homepage now uses a separate transparent photographic moon, independent scroll parallax, a link to the closing horizon section, and a consistent crescent brand mark. Earlier sky assets below remain as source references.

Current final assets, created with the **built-in imagegen tool** and encoded to WebP with alpha preserved:

- `public/media/moon-future.webp` — 1254 × 1254 transparent lunar photograph. The hero and closing horizon reuse this asset. CSS blends it into the daylight sky and softens the outer silhouette.
- `public/media/sky-horizon.webp` — 1586 × 992 desktop sky, with the former small moon removed and the aircraft repositioned below the main moon layer.
- `public/media/sky-horizon-mobile.webp` — 941 × 1672 portrait sky, independently composed for mobile.
- `public/media/og-moon-journey.webp` — browser-rendered screenshot of the revised desktop hero, encoded with Sharp for the site’s social preview.

### Final moon prompt

Use case: photorealistic-natural. Asset type: large photographic daytime moon cutout for a blue-sky artist portfolio. A beautiful extremely detailed waxing gibbous Earth's moon, about 75 percent illuminated, bright cratered face on the LEFT, shadowed quarter on the RIGHT. Realistic high-resolution telescopic photography, fine lunar mare and craters, muted ivory silver whites with cool blue shadows, softly veiled by Earth's daytime atmosphere. The moon should feel naturally visible in a sunny cornflower-blue sky, pale luminous and atmospheric, not a glowing science fiction planet. Perfect round moon silhouette, fully contained with only 3 percent transparent padding around its circumference, centered, square composition. Delicate natural terminator and subtle shaded edge. No stars, no surrounding sky, no background whatsoever, true transparent alpha around the moon. No cast shadow, no outer glow, no text, no rings. The moon will be displayed at 350-500px diameter as the main focal point of a realistic photographic sky website. Genuine transparent background.

### Final desktop edit prompt

Edit the reference landscape sky photograph for a website. Preserve the exact landscape composition, realistic cornflower-blue daytime sky, fine grain, all original soft cirrus and cumulus cloud formations, lighting and negative space. Make ONLY these changes: remove the existing small moon entirely and restore clean seamlessly matching blue sky where it was. Move the tiny realistic white passenger airplane down to approximately 72 percent across and 58 percent down, still heading diagonally upward right. Its original long twin vapor contrail now extends naturally diagonally behind it toward 44 percent across at the bottom edge. Preserve the distant scale of the plane and original photographic realism. The entire upper two-thirds especially upper-right should be clean open sky for an independently composited large photographic moon. No moons at all, no text, no interface. Preserve the original aspect ratio.

Reference: `public/media/sky-ascent.webp`.

### Final mobile edit prompt

Edit the reference portrait sky photograph for a mobile website. Preserve the portrait aspect ratio, the exact original natural cornflower-blue sky color, luminous soft cumulus clouds along the bottom and right edge, delicate cirrus upper-left, fine photographic grain and lighting. Make ONLY these changes: remove the existing moon entirely, filling its area with perfectly matching clean blue sky. Move the tiny white distant passenger airplane down to 76 percent across and 62 percent down, heading upward-right. Move its realistic twin vapor contrail so it extends behind it toward 23 percent across at the bottom. Keep the scale of the airplane very small and believable. Top 55 percent of the image should be open blue sky with original delicate wisps only, ready for a separate large moon layer. No moons anywhere, no text, no interface. Preserve original image quality and earthly photographic realism.

Reference: `public/media/sky-ascent-mobile.webp`.

## Earlier source compositions

The supplied `UIinspo.jpg` was inspected before implementation. It establishes the blue photographic sky, daytime moon, distant plane, contrail, negative space, and small project labels. There were no licensed Suisse Int’l assets in the repository, so the site uses locally hosted Inter, with its OFL license.

Two new environmental photographs were created using the **built-in imagegen tool**, not the CLI/API fallback. These are site scenery; the portfolio thumbnails, portrait, archive photographs, writing, and films come from Aidan’s verified original site.

Final project assets:

- `public/media/sky-ascent.webp` — desktop photographic environment, 1586 × 992, approximately 97 KB.
- `public/media/sky-ascent-mobile.webp` — independently composed portrait environment, 941 × 1672.

Generated originals remain in the original Codex generated-images directory. Sharp performs WebP encoding only. The app uses responsive `<picture>` sources, high-priority image loading, subtle GSAP parallax, a slowly moving cloud layer, and an independent SVG continuation of the journey. HTML project links remain separate from the image.

## Final desktop prompt

Use case: photorealistic-natural. Asset type: high-resolution photographic background for a cinematic artist portfolio, landscape 16:10 composition, preferably 2400px wide or more. Input image is a mood/composition reference only, never reproduce its text. Create an extraordinarily beautiful real-world clear afternoon blue sky photographed from the ground on fine grain 35mm film. Natural soft medium cornflower blue at the top, gently brighter misty pale blue low down. Delicate detailed white cirrus and voluminous soft sunlit cumulus clouds along the lower left and right edges, airy cloud wisps at the upper far left. Vast blue negative space across left and center. A tiny photorealistic white passenger aircraft seen from very far below at approximately 70% across and 38% down, heading diagonally upward right. Behind it a realistic long twin vapor contrail runs diagonally down left toward 44% across at the bottom, slightly dispersed and naturally uneven. A small delicate waning gibbous daytime moon with visible craters at 71% across and 17% down, approximately 6% of image width, faint atmospheric blue over the shadows. Realistic earthly scale, dreamy optimism and tranquil endless depth, nuanced atmosphere, fine analog grain, subtle sun from upper left. The plane should be a tiny recognizable distant aircraft, not a close-up render. Image should look like a magnificent sky photograph, never space or fantasy. No text, no typography, no UI, no symbols, no watermark. The picture will be used behind real HTML typography.

Reference: the supplied `UIinspo.jpg`.

## Final mobile prompt

Use case: photorealistic-natural. Create a portrait 9:16 mobile art-directed version of the provided beautiful sky photo. This is an image asset, no UI or text. Preserve the exact natural cornflower-blue color, soft sunlit clouds, atmospheric realistic daytime moon, small faraway white passenger airplane and fine analog photograph texture from the reference, but recompose for portrait. Intentional composition: moon fully contained centered at 79% across and 17% down, about 12% of image width. Tiny distant airplane centered at 77% across and 40% down, heading upward-right. A long white twin vapor contrail extends diagonally behind the airplane toward 22% across at 100% down; at 60% down contrail crosses about 57% across, at 75% down about 42% across. Fine dispersed realistic vapor. Open quiet blue negative space in top-left and center-left from 20% through 50% of height, where real HTML name text will go. Beautiful airy white cumulus clouds mostly confined to bottom quarter and lower right, subtle cirrus wisps top-left edge. Tranquil, optimistic, luminous. An actual atmospheric sky photograph from the ground, never space or fantasy or illustration. No text, no watermark, no interface.

Reference: the generated desktop sky photograph.
