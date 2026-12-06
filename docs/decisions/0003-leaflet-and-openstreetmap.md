# 0003. Draw the map with Leaflet and OpenStreetMap

- Status: accepted
- Date: 2026-12-05

## Context

The map used the Google Maps JavaScript API, which needs an API key, a billing account and
Google's terms, and loads a large script from Google.

## Options

1. **Google Maps**, as before: familiar, but a key to protect and billing to watch.
2. **Leaflet with OpenStreetMap tiles**: open source, no key, a small library; clustering with
   `leaflet.markercluster`. The public tile servers ask for moderate use and the credit.
3. **MapLibre GL with vector tiles**: smoother and styleable, but needs a tile provider (often
   with a key) and a heavier library.

## Decision

Leaflet 1.9 with OpenStreetMap tiles (chosen by the project owner), behind the app's own
`MapProvider` interface (`src/app/maps/`), so that the library can change again.

## Consequences

- No API key anywhere in the app.
- The OpenStreetMap credit stays on the map; the service worker caches tiles already seen, within
  the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
