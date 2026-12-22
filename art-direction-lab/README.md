# Art Direction Lab

The viewing room runs locally on [localhost port 5188](http://localhost:5188/). Use a current Node installation. The tested environment used Node 24 on Windows.

## Start

In PowerShell from the workspace root, run the following commands.

```powershell
Set-Location .\art-direction-lab
npm.cmd ci
npm.cmd start
```

Dependencies are already installed in this working copy. For a normal restart, run just `npm.cmd start` from this directory. The server binds to localhost and fails if the port belongs to another process. To choose another port set `$env:LAB_PORT = '5198'` in the shell used for the lab and its checks.

## Inside the room

Hold, pull in different directions, and release. Several pieces respond to repeated touches. The calendar can run backwards. The night sky remembers the trail of a finger. The last horse slows to a stop when held in the middle and reverses on the left.

| Input | Action |
| --- | --- |
| Arrow keys | Change source and keep the current letter |
| A or B | Choose incorporation or interpretation |
| Filename | Open the native picker |
| H or the eye button | Hide the switcher |
| H or a double tap on the artwork | Restore controls |
| R or the circular arrow | Restart this work |
| Space or the play button | Pause or resume |

Tab to use the native buttons. A focused button responds to Space directly. With reduced motion enabled the scene opens paused. Press play for the kinetic version. The entire address, including the part after `#`, restores the selection. Everything is silent.

## Source and scene contract

- The Node server exposes only `www/`. The originals in `../images/` are inputs. Startup and `npm.cmd run sync` reconcile the inventory, copy readable assets, and write the public file list. The manifest, observations and review files remain outside the web root.
- The filename and its hash determine the stable scene directory. Each directory has independent `a.js` and `b.js` modules. A factory returns a drawing function. Only A receives a decoded image. B uses original paths, simulation, locally packaged type and procedural textures.
- To add a reference, sync after it appears in the collection. Open it in full, record the observations and concepts in `notes/<id>.json`, and implement both modules in `www/scenes/<id>/`. A missing module is a failed scene. The check fails until both exist. Changing the drawing code or reference invalidates the corresponding review stamp.
- `www/room.js` owns input, routing and the display clock. It cancels the previous frame callback, drops the previous drawing closure and rejects stale asynchronous loads. Individual modules have no animation loops or event subscriptions. Resizing restarts the current scene.
- The canvas backing buffer is capped by pixel count and device density. Expensive frames trigger a lower render cadence. The blue tree limits branch depth on phones, the knot reuses a small shaded texture, and the peak thins its point field.
- Bodoni Moda and IBM Plex Mono are installed locally through Fontsource. Their licenses are in the respective packages. The supplied images stay in this local study. Publication rights have not been assessed.

## Reproduce the checks

Keep the lab server running in another terminal. All commands below run from this directory. The browser installer is a one-time step after a clean install and stores the headless executable in the project dependencies.

```powershell
npm.cmd run browser
npm.cmd test
npm.cmd run review
npm.cmd run sheet
npm.cmd run motion
node stress.mjs
```

- `npm.cmd test` runs an isolated inventory fixture, checks the registry, and opens Chromium for a route and control sweep. The intentionally damaged sample reports its name during the test. A separately injected module failure verifies recovery.
- `npm.cmd run review -- 3 4` restricts desktop and touch captures to particular one-based sources. `npm.cmd run sheet -- 3 4` lays out those captures. With no arguments the sheet shows all opening frames in file order with A to the left of B.
- `npm.cmd run motion -- 1 4` advances the browser clock for the inclusive range from 1 through 4. Each ten-second sequence covers automatic movement, a held loop, release and a second tap. It writes 31 sampled frames as an animated WebP and a nine-frame strip. Use `node proof.mjs 1 4` to compare strips. The stepped captures show gesture timing. They do not measure refresh rate.
- `node stress.mjs` runs four selected scenes with Chromium CPU throttling, followed by rapid replay, a variant change and rotation. The timings are browser callback intervals on this machine.
- To use a different local Chromium executable, set `LAB_BROWSER` to its full path. The Windows headless shell is the tested configuration.
