# Aidan Wedge | Art Direction Lab

## Launch prompt

Copy this prompt into the build agent with this file and the images directory at the workspace root.

> Read `Art Direction Lab.md` and build the complete exhibition. **There is already a project in this workspace. Leave it and its running server completely untouched.** Create a new standalone project in `art-direction-lab/` with its own dependencies and scripts. Serve it on a different, unused local port. Prefer 5188 if available and distinct from the existing project’s port. Keep the root `images/` folder read-only.
>
> Shoot delusionally high. Give every single piece the ambition of becoming the most beautiful, inventive interactive artwork anyone has ever experienced in a browser. Imagine a room full of the world’s finest artists, filmmakers and creative coders falling silent, then crowding around the screen to try it themselves. What happens under their fingertips that they still talk about ten years later? Build that moment.
>
> For every image, make two independent full-screen landing pages. A brings the actual image to life. B invents a new world inspired by that image alone, without using its pixels. You have complete creative freedom. Prototype the most improbable idea for each piece early. Push past the first impressive result. Build the switcher and finish every pair in small batches. Track progress across sessions, inspect every work in a browser and refine the weakest pieces until they could open the exhibition. Leave the new server running and report its exact URL, coverage and what you verified.

## Keep the existing project untouched

- Create `art-direction-lab/` as an independent project at the workspace root. If that name already belongs to unrelated work, choose a fresh directory. On later sessions resume the lab you created.
- Keep all new files, installs, configuration, lockfiles, scripts, generated assets, progress records and review captures inside the lab. Run commands there. Leave the existing project’s code, dependencies, workspace configuration, ports and processes unchanged.
- Read the original images from the workspace’s root `images/` directory. Copy only the assets the lab needs into its own served directory. Never serve the whole workspace.
- Check the existing project’s configured port and active listeners before starting the lab. Use `http://localhost:5188` if distinct and free, otherwise choose another unused port. Never stop another server to claim a port. Verify the lab URL opens the exhibition and that the existing project remains undisturbed.

## The brief

We are exploring what Aidan’s future site could **feel like**. The previous approach blended too many references into one aesthetic. This experiment gives every image its own world. If there are N images, the exhibition must contain **2 × N individually art-directed landing pages** inside one application.

The work is pure digital art. Forget conversion, navigation menus, project listings, marketing copy, CMS, authentication, migration, backend and infrastructure. No required plane, moon, contrail, typeface, colour palette or layout. Use Aidan’s name only when typography contributes to the piece. The only shared interface is the exhibition switcher.

## Aim beyond what seems possible

Imagine each work is the only piece selected to represent a decade of interactive art. Give it a visual idea strong enough to survive a frozen frame, a ten-second sequence that seems impossible and a discovery that only happens when a person plays. A quiet image deserves just as much invention as a chaotic one.

For each variant, write one sentence describing the impossible thing a visitor can do. Make the riskiest few seconds work first. If the literal simulation is too costly, invent a convincing illusion through staging, light, timing and sound. Preserve the extraordinary part of the idea.

After the first successful version, ask which moment an experienced viewer could predict. Rework that moment. Then remove one effect and see whether the piece gets stronger. Judge ambition by the depth of the experience, even when the final gesture is almost imperceptible.

## Discover and study the collection

1. Enumerate image files in `images/` at startup or build time. Use stable file-based IDs and natural filename ordering. Preserve the originals. Count files separately even when two look similar. Report unreadable files by name and continue with the others. Keep generated materials outside the source directory.
2. Create a persistent development manifest with one row per source. Track filename, visual observations, separate A and B concepts, implementation status, browser review, evidence and next refinement. Reconcile against the folder on each run. New files need new pairs. Preserve completed work when the order changes.
3. Open every reference individually at full size using visual tools. Look at how the eye enters and leaves, the balance of light and mass, edge quality, material, negative space, depth, scale and emotional tension. Notice one small detail a casual viewer might miss. Record what could move, what should stay still and what the visitor could influence.
4. Design from that single image in isolation. Compare against other concepts only to catch repetition. Choose a specific visual event and a gesture that feels inevitable for this material. Avoid prescribing the same effect to the whole folder.

## Make two genuinely different works

### A · Incorporation

Use the actual source visibly as the central material. Preserve a recognizable relationship to the original composition. Decide which parts have depth, weight, light, elasticity or life. Where appropriate, separate foreground and background, rebuild occluded space, simulate light passing through a material or let a small detail alter the entire environment. A single flat image with a global wobble, zoom or cursor parallax is an unfinished sketch.

### B · Interpretation

Close the image after studying it. Retain two or three specific qualities and invent an entirely new composition, subject, motion system and interaction. Build with original geometry, typography, illustration, procedural textures, simulations or other original assets. Use no source image pixels, crops, traces, texture samples or filtered copies in B. The connection should be felt even when the subject changes completely.

**Pair test.** A viewer should recognize the source in A, sense its influence in B and want to play with both for different reasons. If B feels like A with a layer switched off, redesign B.

## Choreograph the interaction

Give each piece a life of its own, a meaningful response to the visitor and a deeper discovery. Design these together. A still composition can contain extraordinary complexity beneath the surface.

- **Before input** — Compose a beautiful first frame. Let the world breathe, gather tension or signal how it might respond.
- **During play** — Give motion a physical or emotional logic. Consider velocity, direction, pressure where available, proximity, stillness, accumulated gestures, dragging, holding, scrolling or touch. Choose the inputs that fit. Make the immediate response satisfying and the consequences legible.
- **After input** — Let the world remember something. A disturbance can propagate, settle into a new arrangement or reveal a hidden scale. Reward sustained curiosity and allow a graceful return.

For example, in a print a visitor might pull a loose thread of ink until the perspective unravels. Its paired interpretation might turn the rhythm of the printed marks into a three-dimensional field that folds around the visitor’s path. Invent a relationship this specific for every source. Leave these examples behind when designing.

Use the medium each idea deserves. Consider WebGL, custom shaders, three-dimensional scenes, physically grounded simulations, Canvas, SVG, expressive HTML typography or combinations. Share technical utilities freely. Keep art direction, staging and motion individual. Avoid a recurring hero template, ubiquitous particle backgrounds, interchangeable glow effects and identical camera moves.

## The viewing room

- Present one full-viewport work at a time. Provide a small, collapsible overlay with previous and next image buttons, A/B toggle, filename, position, direct image picker and replay. Let viewers hide everything for an uninterrupted view and easily recover the controls.
- Support arrow keys for images, A and B for variants and H for the overlay. Provide touch controls. Preserve the selected variant when switching images. Keep the same image when toggling variants. Give every piece a shareable local URL and restore it on reload.
- Keep controls visually separate from the art. Allow gestures to reach the active piece. Recompose for portrait and landscape. Offer a pause control and reduced-motion behavior that retains the artwork’s strongest still.
- Lazy-load the active work. Release animation loops, listeners, audio, GPU resources and unused textures on exit. Cap rendering cost on slower devices. Keep any sound opt-in. A failed scene must leave the switcher usable.

## Finish the whole collection

1. Set up the standalone lab and its separate server. Build a thin shell and one exceptional pair end to end. Verify switching, replay and cleanup before expanding. Keep developing the remaining pairs without waiting for approval.
2. Work in batches of two or three source files. Maintain separate scene modules. Update the manifest after every pair with what exists and what still needs review. If a session ends, resume at the first incomplete item.
3. Open **every variant** in a real browser. Inspect desktop and phone captures at rest and during interaction. Watch the motion, try an unexpected gesture, switch away and back, and compare the result with the source. Record the weakest moment, improve it and inspect again. Be honest about any checks you could not run.
4. Make a private contact sheet of all the finished scenes. Look for repeated silhouettes, type treatments, palettes and interaction tricks. Rework the most interchangeable pieces. Give the last pair the same attention as the first.
5. Check the discovered file list against the scene registry. Require exactly one A and one B for every input. Cycle through all scenes, check for missing assets and console errors, and verify that inactive works stop running. A placeholder or generic fallback counts as unfinished.

Deliver the runnable exhibition, startup command, coverage counts, review evidence and any specific remaining gaps. Keep the manifest and critique out of the artwork.
