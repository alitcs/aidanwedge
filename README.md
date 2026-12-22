# Aidan Wedge

The application root is this directory. Node serves the React portfolio, Studio, previews, uploads and JSON endpoints on one origin. Vite builds browser modules. A static upload of dist alone cannot run the site. The historical static host descriptor is unused.

## Local setup

Use Node 24 and npm. From a clean checkout, run the following in the repository root.

```sh
npm ci
npx playwright install chromium
npm run migrate
npm run seed
npm run dev
```

Open [the portfolio](http://127.0.0.1:5173/) and [Studio](http://127.0.0.1:5173/admin). Use exactly 127.0.0.1 with the configured port. Click **Sign in** for the local editor or **Test non-editor access** for a denied session. No cloud account or secret is used. Keep PGHOST and MEDIA_BUCKET unset. Local mode is loopback only. Startup with NODE_ENV=production rejects the local launch command.

The seed provides all writing and collection data, local photographs and covers, YouTube references and remote Cargo video sources. For fully local hosted video playback, allow roughly 2 GB of additional disk and run the following before or after the first seed. The transfer is already complete in the working copy.

```sh
npm run transfer
npm run seed
```

The transfer reads publicly referenced originals, checks byte counts, creates H.264 MP4s and posters, and compares durations. It needs internet and may take several minutes. The 18 YouTube positions always rely on the provider. See [migration](docs/MIGRATION.md) for restrictions.

## Daily use

- `npm start` starts Node with the last client build. `npm run dev` builds and starts it. Restart after changes to server code and rebuild for changed browser code. Editing and publication never need these steps.
- `npm run migrate` initializes missing tables and reports proposed changes without writing catalog records. `npm run seed` imports approved entries from seed/. `npm run rollback` restores the preceding import if the catalog has not since changed. Review [migration](docs/MIGRATION.md) first.
- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` check TypeScript, Biome errors, service tests and the production client bundle. Node serves the font and media paths Vite leaves unresolved.
- `npm run test:browser` starts a separate test instance on port 5198 and uses an isolated SQLite folder. It needs the client build. Test records never enter the default catalog.
- With the seeded app running on port 5173, run `npm run reconcile`, `npm run test:public`, `npm run test:performance`, and `npm run test:providers`. The last command checks third-party playback separately. Results are time and environment specific. `npm run studies` saves three compositions and transition samples under .artifacts/. See [review notes](docs/REVIEW.md).
- `npm run art` rebuilds the print plates from existing photographs. Keep generated derivatives alongside the sources in public/media. The original client materials in images/ and all review evidence stay out of the deployment.
- `npm run serve` uses the configured Cognito adapter. Read [the AWS guide](docs/AWS.md) before provisioning.

## Storage and recovery

Local records, histories and expiring sessions live in .local-data/portfolio.db. Media occupies .local-data/media. Set DATA_DIR to an absolute private directory to run an independent copy. Node creates missing tables on startup. The Postgres adapter uses the same schema and publishing service with a row lock. The catalog is intentionally small and serialized as one document. Immutable history is stored separately. This favors atomic publication for one artist. Measure response size and lock time before scaling to a large editorial team.

For a local backup, stop Node and copy the entire private data directory including SQLite sidecars, media and the last import checkpoint to a separate protected location. For recovery, copy that backup into a new empty private folder. Point DATA_DIR at the copy and start on an unused PORT. Check a known revision, an uploaded clip, a legacy address and the editor before switching back. Old session cookies should be discarded after restoration. Keep both copies until verified. No backup, draft or raw export belongs in Git.

See [Aidan’s guide](docs/EDITOR.md) for publishing and [PROGRESS.md](PROGRESS.md) for evidence and launch blockers.
