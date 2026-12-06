// Vercel Function: relays a city's GBFS feed through Vercel's cache, so that
// every visitor shares one request to the feed per minute, instead of each
// browser asking for it. ?city=nantes picks the city (Lyon by default).
import { CITIES, DEFAULT_CITY } from '../../cities.config.js'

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
  const cityId = new URL(request.url).searchParams.get('city') ?? DEFAULT_CITY
  const city = CITIES.find((known) => known.id === cityId)
  if (!city) {
    return new Response('Unknown city', { status: 404 })
  }
  try {
    const upstream = await fetch(`${city.feed}/${feed}`)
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
    console.error(`${city.id} feed ${feed}:`, error)
    return new Response('The bike-share feed is unavailable', {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
