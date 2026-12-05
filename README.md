# Vélib Lyon

Map of Lyon's bike-sharing stations, with bike reservation.

## Requirements

- [Node.js 26](https://nodejs.org/) (see `.nvmrc`) and pnpm. Node.js 25 and later no longer ship
  Corepack: run `npm install --global corepack && corepack enable` once to get the pnpm version
  pinned in `package.json`.
- Optional: [Task](https://taskfile.dev/) for the shortcuts below, [Docker](https://docs.docker.com/)
  to run the app in a container, [mkcert](https://github.com/FiloSottile/mkcert) for local HTTPS.

## Getting started

```sh
task install   # pnpm install, then creates .env from .env.example
```

Fill in the API keys in `.env`:

| Variable                   | Where to get it                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `VITE_GOOGLE_MAPS_API_KEY` | [Google Cloud console](https://console.cloud.google.com/google/maps-apis/credentials) |
| `VITE_JCDECAUX_API_KEY`    | [JCDecaux developer portal](https://developer.jcdecaux.com/)                          |

Then start the app with one of:

```sh
task dev       # dev server on the host
task up        # dev server in Docker (task down to stop it)
```

The app runs on http://localhost:5173.

### Local HTTPS

```sh
task cert      # creates .certs/ with mkcert, trusted by your browsers
```

The dev server then runs on https://localhost:5173, on the host and in Docker.

## Tasks

| Task           | What it does                                                   |
| -------------- | -------------------------------------------------------------- |
| `task install` | Installs the dependencies and creates `.env`                   |
| `task dev`     | Starts the dev server on the host                              |
| `task up`      | Starts the dev server in Docker                                |
| `task down`    | Stops the Docker containers                                    |
| `task cert`    | Creates a local HTTPS certificate                              |
| `task lint`    | Checks formatting (Prettier) and lints the code (ESLint)       |
| `task test`    | Runs the unit tests (Vitest) and end-to-end tests (Playwright) |
| `task build`   | Builds the site into `dist/`                                   |

Each task runs a `pnpm` script from `package.json`, which you can also run directly.

## Tests

- Unit tests: `pnpm test:unit` (Vitest, `tests/unit/`).
- End-to-end tests: `pnpm test:e2e` (Playwright, `tests/e2e/`). They build the site and run it in
  Chromium, Firefox, WebKit and two phones, with Google Maps and the station data stubbed. Run
  `pnpm exec playwright install` once to download the browsers.

Every pull request to `dev` runs the checks, the build and all tests on GitHub Actions.
