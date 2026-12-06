// Reports errors in production to Sentry, when the project key is set on
// Vercel (VITE_SENTRY_DSN). Without it, nothing is loaded or sent.

export async function startErrorTracking(dsn = import.meta.env.VITE_SENTRY_DSN) {
  if (!dsn) return
  // Loaded only when needed, so that the page without Sentry stays light.
  const Sentry = await import('@sentry/svelte')
  Sentry.init({
    dsn,
    // Vercel's environment: preview (pull requests and dev) or production.
    environment: import.meta.env.VITE_VERCEL_ENV ?? import.meta.env.MODE,
    release: import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA,
    // Errors only, without personal data: no user details, cookies, headers or
    // query strings, and no session replay or performance tracing.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      urlQueryParams: false,
      httpBodies: [],
    },
  })
}
