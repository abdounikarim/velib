# 0002. Host the site on Vercel

- Status: accepted
- Date: 2026-12-05

## Context

The site was hosted on a server of its own (OVH, then a Google App Engine file). It needs a
preview of each pull request, a pre-production, releases to production that can be rolled back,
and a small server side to relay the station feeds and the address search with a cache.

## Options

1. **A server or container to run ourselves** (VPS, Docker): full control, but updates, TLS,
   backups and monitoring are ours to run.
2. **Vercel**: static site plus Functions in `api/`, a preview per pull request, a shared cache in
   front of the Functions (`CDN-Cache-Control`), free for a project this size.
3. **Netlify or Cloudflare Pages**: close to Vercel; nothing the project needs that Vercel lacks.

## Decision

Vercel (chosen by the project owner). `vercel.json` sets the build and the security headers; `dev`
is the pre-production, `production` the production branch, moved by version tags; Functions in
`api/` relay the bike-share feeds and Nominatim. See README, Deployment.

## Consequences

- No server to maintain; previews and rollbacks come with the platform.
- The Functions follow Vercel's web `GET(request)` signature, which Vite's dev and preview
  servers also call (`vite.config.js`), so the same code runs locally.
