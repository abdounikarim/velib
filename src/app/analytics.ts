// Audience measure with Vercel Web Analytics: no cookie, no identifier kept
// from one day to the next, only page views counted together. It runs on the
// production site only, once turned on in the Vercel project (Analytics tab).

export async function startAnalytics(environment = import.meta.env.VITE_VERCEL_ENV) {
  if (environment !== 'production') return
  const { inject } = await import('@vercel/analytics')
  inject({
    mode: 'production',
    // The page address without its hash: an open station stays private.
    beforeSend: (event) => ({ ...event, url: event.url.split('#')[0] }),
  })
}
