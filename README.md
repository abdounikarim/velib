# Vélib Lyon

Map of Lyon's bike-sharing stations, with bike reservation.

## Requirements

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose.
- [Task](https://taskfile.dev/installation/).
- [mkcert](https://github.com/FiloSottile/mkcert#installation), for local HTTPS.
- Optional: [Node.js 26](https://nodejs.org/) (see `.nvmrc`) and pnpm on the host, for the Git
  hooks, your editor and the tests. Node.js 25 and later no longer ship Corepack: run
  `npm install --global corepack && corepack enable` once to get the pnpm version pinned in
  `package.json`.

## Getting started

```sh
task install
```

This one command sets up everything and starts the app in Docker:

1. creates `.env` from `.env.example` and asks for each variable that is still empty (there is
   none for now: the app needs no API key);
2. creates a local HTTPS certificate with mkcert, trusted by your browsers;
3. builds the Docker image and installs the dependencies in it, and on the host when pnpm is
   there;
4. starts the dev server and waits until it answers.

The app then runs on https://localhost:5173. Run `task install` again at any time: it keeps your
`.env` and your certificate.

The map is drawn with [Leaflet](https://leafletjs.com/) and
[OpenStreetMap](https://www.openstreetmap.org/copyright) tiles, which need no key: the credit to
OpenStreetMap shown on the map is required. The public OpenStreetMap tile servers are run by
volunteers for moderate traffic, see their
[tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

Station data comes the [Vélo'v open data feed](https://transport.data.gouv.fr/datasets/stations-velov-de-la-metropole-de-lyon-disponibilites-temps-reel)
of the Métropole de Lyon (GBFS, Licence Ouverte 2.0), which needs no key.

## Tasks

| Task           | What it does                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `task install` | Sets up everything and starts the app in Docker (see above)                                          |
| `task up`      | Starts the dev server in Docker and waits until it answers                                           |
| `task logs`    | Follows the dev server logs                                                                          |
| `task down`    | Stops the Docker containers                                                                          |
| `task env`     | Creates `.env` and asks for the variables that are still empty                                       |
| `task cert`    | Creates the local HTTPS certificate                                                                  |
| `task deps`    | Builds the Docker image and installs the dependencies                                                |
| `task dev`     | Starts the dev server on the host, without Docker                                                    |
| `task lint`    | Checks formatting (Prettier), lints the code (ESLint) and checks the types (TypeScript), on the host |
| `task test`    | Runs the unit (Vitest) and end-to-end (Playwright) tests, on the host                                |
| `task build`   | Builds the site into `dist/`, on the host                                                            |

`task lint`, `task test` and `task build` run a `pnpm` script from `package.json`, which you can
also run directly.

## Tests

- Unit tests: `pnpm test:unit` (Vitest, `tests/unit/`).
- End-to-end tests: `pnpm test:e2e` (Playwright, `tests/e2e/`). They build the site and run it in
  Chromium, Firefox, WebKit and two phones, with the map tiles and the station data stubbed. Run
  `pnpm exec playwright install` once to download the browsers.

Every pull request to `dev` runs the checks, the build and all tests on GitHub Actions.

## Deployment

The site is deployed on [Vercel](https://vercel.com/), configured by `vercel.json`: Vercel installs
the dependencies with the pnpm version pinned in `package.json` (through Corepack), runs
`pnpm build` and serves `dist/` with a few security headers.

Every push gets its own deployment:

- each pull request gets a preview URL, posted on the pull request;
- `dev` is the pre-production: its deployment is always at the same branch URL.

### Set up the Vercel project (once)

1. On Vercel, **Add New… > Project** and import this GitHub repository. Vercel detects Vite and
   reads `vercel.json`: keep the defaults.
2. In **Settings > Environment Variables**, add `VITE_GOOGLE_MAPS_API_KEY` (and, if you have one,
   `VITE_GOOGLE_MAPS_MAP_ID`) for the **Preview** and **Production** environments.
3. In **Settings > Environments > Production**, set the production branch to `production`. No such
   branch exists yet, so nothing goes to production until the release step: `dev` and the pull
   requests only get preview deployments.
4. In the Google Cloud console, allow the Vercel domains in the key's website restrictions, for
   example `https://*.vercel.app/*`. The key ends up in the public JavaScript like any browser key:
   the restrictions are what protect it.
