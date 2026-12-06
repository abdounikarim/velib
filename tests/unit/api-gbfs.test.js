import { afterEach, describe, it, expect, vi } from 'vitest'
import { GET } from '../../api/gbfs/[feed].js'

const request = (feed) => new Request(`https://velib.example/api/gbfs/${feed}`)

describe('GET /api/gbfs/:feed', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('relays a feed, cached by Vercel for as long as it stays valid', async () => {
    const fetch = vi.fn(async () => new Response('{"data":{"stations":[]}}'))
    vi.stubGlobal('fetch', fetch)

    const response = await GET(request('station_status.json'))

    expect(fetch).toHaveBeenCalledWith(
      'https://download.data.grandlyon.com/files/rdata/jcd_jcdecaux.jcdvelov/station_status.json',
    )
    expect(response.status).toBe(200)
    expect(await response.text()).toBe('{"data":{"stations":[]}}')
    expect(response.headers.get('CDN-Cache-Control')).toContain('s-maxage=60')
  })

  it('relays another JCDecaux city from its Cyclocity feed', async () => {
    const fetch = vi.fn(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetch)

    await GET(new Request('https://velib.example/api/gbfs/station_status.json?city=nantes'))

    expect(fetch).toHaveBeenCalledWith(
      'https://api.cyclocity.fr/contracts/nantes/gbfs/v2/station_status.json',
    )
  })

  it('refuses a city it does not know', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)

    const response = await GET(
      new Request('https://velib.example/api/gbfs/station_status.json?city=paris'),
    )

    expect(response.status).toBe(404)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('keeps the station list longer than the bikes and docks', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}')),
    )
    const response = await GET(request('station_information.json'))
    expect(response.headers.get('CDN-Cache-Control')).toContain('s-maxage=86400')
  })

  it('refuses any other path', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)

    const response = await GET(request('..%2F..%2Fsecret'))

    expect(response.status).toBe(404)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('says when the feed is down, without caching that answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 503 })),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const response = await GET(request('station_status.json'))

    expect(response.status).toBe(502)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })
})
