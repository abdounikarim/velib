# 0005. Read the GBFS feeds through a cached relay

- Status: accepted
- Date: 2026-12-06

## Context

The app read the JCDecaux API with a key in the page, so anyone could copy it. The Métropole de
Lyon publishes the same Vélo'v data as an open GBFS feed, without a key, and JCDecaux publishes
GBFS feeds for the other cities it runs (`api.cyclocity.fr`).

## Options

1. **Each browser reads the feed**: simple, but every visitor asks the publisher, and the feed
   must allow the site's origin (CORS).
2. **A relay on the site** (`api/gbfs/[feed].js`) with Vercel's shared cache: one request a minute
   to the publisher for the bikes and docks, one a day for the station list, whatever the traffic;
   no CORS question; a strict Content Security Policy (`connect-src 'self'`).

## Decision

The relay. The cities, their feeds and their data credits are listed once in `cities.config.js`;
the relay only reads the feeds of the cities listed there (`?city=`), Lyon by default.

## Consequences

- The publishers see one client, the site, which follows their refresh times (`ttl`).
- Offline, the service worker serves the last answer of the relay.
