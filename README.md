# Vélib Lyon

Map of Lyon's bike-sharing stations, with bike reservation.

Built with [Svelte 5](https://svelte.dev/) and [Vite](https://vite.dev/), styled with
[Tailwind CSS](https://tailwindcss.com/), the map drawn by [Leaflet](https://leafletjs.com/), and
deployed on [Vercel](https://vercel.com/).

## Requirements

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose.
- [Task](https://taskfile.dev/installation/).
- [mkcert](https://github.com/FiloSottile/mkcert#installation), for local HTTPS.
- Optional: [Node.js 26](https://nodejs.org/) (see `.nvmrc`) and pnpm on the host, for the Git
  hooks, your editor and the tests. Node.js 25 and later no longer ship Corepack: run
  `npm install --global corepack && corepack enable` once to get the pnpm version pinned in
  `package.json`.

## Getting started

No Docker or Node on your computer? Open the repository in GitHub Codespaces (**Code > Codespaces >
Create codespace**) or in VS Code with Dev Containers: `.devcontainer/devcontainer.json` installs
Node, pnpm, the dependencies and Chromium for the tests. Then run `pnpm dev --host`.

Otherwise, with Docker:

```sh
task install
```

This one command sets up everything and starts the app in Docker:

1. creates a local HTTPS certificate with mkcert, trusted by your browsers;
2. builds the Docker image and installs the dependencies in it, and on the host when pnpm is
   there;
3. starts the dev server and waits until it answers.

The app needs no API key and no `.env` file.

The app then runs on https://localhost:5173. Run `task install` again at any time: it keeps your
certificate.

The map is drawn with [Leaflet](https://leafletjs.com/) and
[OpenStreetMap](https://www.openstreetmap.org/copyright) tiles, which need no key: the credit to
OpenStreetMap shown on the map is required. The public OpenStreetMap tile servers are run by
volunteers for moderate traffic, see their
[tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

Station data comes from the [Vélo'v open data feed](https://transport.data.gouv.fr/datasets/stations-velov-de-la-metropole-de-lyon-disponibilites-temps-reel)
of the Métropole de Lyon (GBFS, Licence Ouverte 2.0), which needs no key.
The app reads it through the site's own relay, `/api/gbfs/` (a Vercel Function in `api/gbfs/`),
which Vercel caches: one request a minute to the Métropole for the bikes and docks, one a day for
the station list, whatever the number of visitors. Vite's dev and preview servers call the same
functions. The city menu also shows 18 other cities whose feed JCDecaux publishes
(`cities.config.js`).

Address search uses OpenStreetMap's [Nominatim](https://nominatim.org/), through another relay,
`/api/geocode` (`api/geocode.js`): searches stay within the Lyon area, answers are cached a day, and
the app follows the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/)
(no search while typing, one request per search).

The app can be installed (`public/manifest.webmanifest`) and works offline: a service worker,
built by [vite-plugin-pwa](https://vite-pwa-org.netlify.app/), keeps the app, the last stations and
the map tiles already seen. The end-to-end tests block it, so that their stubs answer, except in
`tests/e2e/pwa.spec.js`.

## Tasks

| Task           | What it does                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `task install` | Sets up everything and starts the app in Docker (see above)                                          |
| `task up`      | Starts the dev server in Docker and waits until it answers                                           |
| `task logs`    | Follows the dev server logs                                                                          |
| `task down`    | Stops the Docker containers                                                                          |
| `task cert`    | Creates the local HTTPS certificate                                                                  |
| `task deps`    | Builds the Docker image and installs the dependencies                                                |
| `task dev`     | Starts the dev server on the host, without Docker                                                    |
| `task lint`    | Checks formatting (Prettier), lints the code (ESLint) and checks the types (TypeScript), on the host |
| `task test`    | Runs the unit (Vitest) and end-to-end (Playwright) tests, on the host                                |
| `task build`   | Builds the site into `dist/`, on the host                                                            |

`task lint`, `task test` and `task build` run a `pnpm` script from `package.json`, which you can
also run directly.

## Tests

- Unit and component tests: `pnpm test:unit` (Vitest, `tests/unit/`; Svelte components with
  Testing Library in `tests/unit/components/`). `pnpm test:coverage` adds a coverage report in
  `coverage/`, and fails under the thresholds set in `vite.config.js`.
- End-to-end tests: `pnpm test:e2e` (Playwright, `tests/e2e/`). They build the site and run it in
  Chromium, Firefox, WebKit and two phones, with the map tiles and the station data stubbed. Run
  `pnpm exec playwright install` once to download the browsers.

- Size budget: `pnpm size`, after `pnpm build`. It fails when the gzipped JavaScript or CSS the
  browser loads first goes over its budget (`scripts/check-size.js`); Sentry is left out.
- Smoke tests: `SMOKE_URL=<site> pnpm test:smoke` (Playwright, `tests/smoke/`). A few checks
  against a deployed site, with the real Vélo'v feed: the stations show on the map, the legal page
  is online, the security headers are sent.

Every pull request to `dev` runs the checks, the build, the size budget and all tests on GitHub Actions, and CodeQL
looks for security flaws in the code. OpenSSF Scorecard rates the repository's security practices
each week. The workflows pin each action to a commit, which Dependabot keeps up to date. Once
Vercel has deployed a pull request, `dev` or production, GitHub Actions runs the smoke tests against
that deployment (`.github/workflows/smoke.yml`): a failure shows on the commit and the pull request.

## Deployment

The site is deployed on [Vercel](https://vercel.com/), configured by `vercel.json`: Vercel installs
the dependencies with the pnpm version pinned in `package.json` (through Corepack), runs
`pnpm build` and serves `dist/` with a few security headers, among which a strict Content
Security Policy (`csp.config.js`): no inline script or style, and only the hosts the app needs. The
preview server sends the same policy, so the end-to-end tests fail on anything it would block.

Every push gets its own deployment:

- each pull request gets a preview URL, posted on the pull request;
- `dev` is the pre-production: its deployment is always at the same branch URL;
- `production` is the production site: only a version tag moves it (see below).

Once a preview is live, Lighthouse (`.github/workflows/lighthouse.yml`) audits it with the
thresholds of `lighthouserc.cjs`: accessibility and best practices below them fail the check, speed
and search engine scores only warn. The report link is in the job's summary.

### Release to production

Production gets a version that pre-production has run: tag a commit of `dev` and push the tag.

```sh
git switch dev && git pull
git tag v0.1.0
git push origin v0.1.0
```

The Release workflow (`.github/workflows/release.yml`) checks that the tag is on `dev`, moves the
`production` branch to it and publishes the release notes on GitHub, written by
[git-cliff](https://git-cliff.org/) from the commit messages since the previous version (grouped by
their `feat:`, `fix:`... prefix, see `cliff.toml`). Before tagging, `pnpm changelog` brings
`CHANGELOG.md` up to date, in a pull request like any change. Vercel then deploys
`production`, and the smoke tests run against it.

To roll back, run the Release workflow by hand (**Actions > Release > Run workflow**) with an earlier
tag, for instance `v0.1.0`. Vercel's **Instant Rollback** works too, for an emergency, until the next
release.

### Set up the Vercel project (once)

1. On Vercel, **Add New… > Project** and import this GitHub repository. Vercel detects Vite and
   reads `vercel.json`: keep the defaults.
2. In **Settings > Environments > Production**, set the production branch to `production`. The
   first release creates that branch: until then, nothing goes to production.
3. Vercel protects preview deployments, so the smoke tests and Lighthouse need a way in: in **Settings >
   Deployment Protection > Protection Bypass for Automation**, create a secret, then add it to the
   GitHub repository as the Actions secret `VERCEL_AUTOMATION_BYPASS_SECRET`.
4. Once production is live, add its address as the repository variable `PRODUCTION_URL`
   (**Settings > Secrets and variables > Actions > Variables**), for instance
   `https://velib.vercel.app`. The Production monitor (`.github/workflows/monitor.yml`) then runs
   the smoke tests against it every hour, and opens an issue labelled `production-down` when they
   fail.

Audience measure: in the Vercel project, open the **Analytics** tab and enable Web Analytics. The
production site then counts page views, without cookies (`src/app/analytics.ts`); previews are not
measured.

### User accounts (optional)

Accounts use [Supabase Auth](https://supabase.com/docs/guides/auth): users sign in with a link sent
by email, without a password. Without the two variables below, the app has no account button and
never loads Supabase.

1. Create a Supabase project in an EU region (Frankfurt or Paris).
2. In **Authentication > URL Configuration**, set the **Site URL** to the production address, and
   add the preview addresses to **Redirect URLs**, for instance
   `https://velib-git-*-abdounikarims-projects.vercel.app/**` and `http://localhost:5173/**`.
3. In the **SQL Editor**, run `supabase/migrations/20261206000000_member_area.sql`: it creates the
   member area's tables (favorites, preferences, reservation history), each readable and writable
   by its owner only (Row Level Security).
4. On Vercel, set `VITE_SUPABASE_URL` (the project URL) and `VITE_SUPABASE_ANON_KEY` (its public
   anon key, safe in the page: the database rules protect the data), and `SUPABASE_SERVICE_ROLE_KEY`
   (secret, never prefixed with `VITE_`): only `api/account.js` uses it, to delete an account at
   its owner's request. Then deploy again.

The app needs no environment variable to run. One is optional:

- `VITE_SENTRY_DSN`: the key of a [Sentry](https://sentry.io/) project. With it, errors in the
  browser are reported to Sentry, without personal data (no user details, cookies, headers or
  session replay). Set it on Vercel in **Settings > Environment Variables**, then deploy again. In
  the Sentry project, also turn on **Prevent Storing of IP Addresses** (Settings > Security &
  Privacy).

## Project structure

| Path             | What it holds                                                               |
| ---------------- | --------------------------------------------------------------------------- |
| `src/App.svelte` | The map page, made of the components in `src/components/`                   |
| `src/app/`       | App logic: station data (`sources/`), map (`maps/`), translations (`i18n/`) |
| `public/`        | Files served as they are, such as images                                    |
| `tests/unit/`    | Unit tests (Vitest)                                                         |
| `tests/e2e/`     | End-to-end tests (Playwright), with stubbed data                            |
| `tests/smoke/`   | Smoke tests against a deployed site                                         |
| `.github/`       | CI, smoke tests, releases and Dependabot                                    |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), and the decisions behind the project in
[`docs/decisions/`](docs/decisions/).

## License

[MIT](LICENSE). Station data: Métropole de Lyon, Licence Ouverte 2.0. Map data: © OpenStreetMap
contributors, ODbL.
