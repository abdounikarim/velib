// Vercel Function: finds addresses in a city's area with OpenStreetMap's
// Nominatim. It goes through the site so that visitors' addresses stay
// private from third parties, answers are cached a day, and the app follows
// Nominatim's usage policy (identified app, few requests).
// https://operations.osmfoundation.org/policies/nominatim/

import { findCity } from '../cities.config.js'

const NOMINATIM = 'https://nominatim.openstreetmap.org/search'

/** Around the Métropole de Lyon: west, north, east, south. */
export const LYON_VIEWBOX = '4.68,45.92,5.08,45.55'

/**
 * Where to search in a city: its own box, or about 20 km around its center.
 * @param {import('../cities.config').City} city
 */
export function cityViewbox(city) {
  if (city.viewbox) return city.viewbox
  const [lat, lng] = city.center
  const round = (n) => Math.round(n * 100) / 100
  return [lng - 0.25, lat + 0.18, lng + 0.25, lat - 0.18].map(round).join(',')
}

/** Nominatim's parameters for a search: the query, its language and the city. */
export function nominatimParams(query, language, cityId) {
  const city = findCity(cityId)
  return new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: '5',
    countrycodes: city.country,
    viewbox: cityViewbox(city),
    bounded: '1',
    'accept-language': language,
  })
}

/** @param {Request} request */
export async function GET(request) {
  const url = new URL(request.url)
  const query = (url.searchParams.get('q') ?? '').trim()
  const language = /^[a-z]{2}$/.test(url.searchParams.get('lang') ?? '')
    ? url.searchParams.get('lang')
    : 'fr'
  if (query.length < 3 || query.length > 200) {
    return Response.json({ error: 'The query must have 3 to 200 characters' }, { status: 400 })
  }
  try {
    const answer = await fetch(
      `${NOMINATIM}?${nominatimParams(query, language, url.searchParams.get('city'))}`,
      {
        headers: { 'User-Agent': 'velib-lyon/1.0', Referer: url.origin },
      },
    )
    if (!answer.ok) throw new Error(`HTTP ${answer.status}`)
    /** @type {Array<{ display_name: string, lat: string, lon: string }>} */
    const places = await answer.json()
    return Response.json(
      places.map((place) => ({
        label: place.display_name,
        lat: Number(place.lat),
        lng: Number(place.lon),
      })),
      {
        headers: {
          'Cache-Control': 'public, max-age=3600',
          'CDN-Cache-Control': 'public, s-maxage=86400',
        },
      },
    )
  } catch (error) {
    console.error('Nominatim:', error)
    return Response.json(
      { error: 'Address search is unavailable' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
