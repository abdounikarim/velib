import { afterEach, describe, it, expect, vi } from 'vitest'
import { GET, LYON_VIEWBOX } from '../../api/geocode.js'

const request = (query) => new Request(`https://velib.example/api/geocode?${query}`)

describe('GET /api/geocode', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('searches the Lyon area in the given language, and keeps only what the app needs', async () => {
    const fetch = vi.fn(async () =>
      Response.json([
        { display_name: 'Place Bellecour, Lyon', lat: '45.7578', lon: '4.832', osm_id: 1 },
      ]),
    )
    vi.stubGlobal('fetch', fetch)

    const response = await GET(request('q=place%20bellecour&lang=en'))

    const called = new URL(fetch.mock.calls[0][0])
    expect(called.host).toBe('nominatim.openstreetmap.org')
    expect(called.searchParams.get('q')).toBe('place bellecour')
    expect(called.searchParams.get('viewbox')).toBe(LYON_VIEWBOX)
    expect(called.searchParams.get('bounded')).toBe('1')
    expect(called.searchParams.get('accept-language')).toBe('en')
    expect(await response.json()).toEqual([
      { label: 'Place Bellecour, Lyon', lat: 45.7578, lng: 4.832 },
    ])
    expect(response.headers.get('CDN-Cache-Control')).toContain('s-maxage=86400')
  })

  it('searches around another city, in its country', async () => {
    const fetch = vi.fn(async () => Response.json([]))
    vi.stubGlobal('fetch', fetch)

    await GET(request('q=place%20royale&lang=fr&city=nantes'))

    const called = new URL(fetch.mock.calls[0][0])
    expect(called.searchParams.get('countrycodes')).toBe('fr')
    expect(called.searchParams.get('viewbox')).toBe('-1.8,47.4,-1.3,47.04')
  })

  it('refuses a query that is too short', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)

    const response = await GET(request('q=ab'))

    expect(response.status).toBe(400)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('says when Nominatim is down, without caching that answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 503 })),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const response = await GET(request('q=bellecour'))

    expect(response.status).toBe(502)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })
})
