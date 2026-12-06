// Vercel Function: relays the Vélo'v GBFS feed through Vercel's cache, so that
// every visitor shares one request to the Métropole de Lyon per minute,
// instead of each browser asking for it.

/** The Vélo'v GBFS feed (same as LYON_GBFS_URL in src/app/sources/gbfs-source.ts). */
const UPSTREAM = 'https://download.data.grandlyon.com/files/rdata/jcd_jcdecaux.jcdvelov'

/** How long Vercel's cache keeps each feed, in seconds. */
export const CACHE_SECONDS = {
  // Bikes and docks change all the time: the feed says to read it every minute.
  'station_status.json': 60,
  // Station names and places hardly change.
  'station_information.json': 86_400,
  'system_information.json': 86_400,
  'gbfs.json': 86_400,
}

/** @param {Request} request */
export async function GET(request) {
  const feed = new URL(request.url).pathname.split('/').pop() ?? ''
  const seconds = CACHE_SECONDS[/** @type {keyof typeof CACHE_SECONDS} */ (feed)]
  if (!seconds) {
    return new Response('Unknown feed', { status: 404 })
  }
  try {
    const upstream = await fetch(`${UPSTREAM}/${feed}`)
    if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`)
    return new Response(await upstream.text(), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        // Vercel's cache keeps the feed, then serves the old copy while it
        // fetches a new one; browsers always ask Vercel.
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'CDN-Cache-Control': `public, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`,
      },
    })
  } catch (error) {
    console.error(`Vélo'v feed ${feed}:`, error)
    return new Response('The Vélo’v feed is unavailable', {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
