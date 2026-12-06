// The Content Security Policy of the site: what the page may load, and from
// where. vercel.json sends it in production; vite.config.js in the preview
// server, so that the end-to-end tests run under it (tests/unit/csp.test.js
// checks that both are the same).
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // No inline script or style: only the site's own files.
  "script-src 'self'",
  "style-src 'self'",
  // OpenStreetMap tiles; data: for the images Leaflet's CSS embeds.
  "img-src 'self' data: https://tile.openstreetmap.org",
  "font-src 'self'",
  // The station feed goes through the site (api/gbfs/); errors go to Sentry;
  // the service worker fetches map tiles to keep them offline; accounts use
  // Supabase.
  "connect-src 'self' https://tile.openstreetmap.org https://*.ingest.sentry.io https://*.ingest.de.sentry.io https://*.ingest.us.sentry.io https://*.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')
