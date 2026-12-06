import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET, hourly } from '../../api/history.js'

const record = (horodate, bikes, stands = 10) => ({
  horodate,
  main_stands: { availabilities: { bikes, stands } },
})

describe('hourly', () => {
  it('keeps the last record of each hour of the last 24 hours, oldest first', () => {
    const now = Date.parse('2026-12-06T10:30:00Z')
    const points = hourly(
      [
        record('2026-12-05 09:00:00+00:00', 1), // more than 24 hours ago
        record('2026-12-06 08:05:00+00:00', 2),
        record('2026-12-06 08:55:00+00:00', 3),
        record('2026-12-06 10:10:00+01:00', 4), // 09:10 UTC
        record('2026-12-06 10:20:00+00:00', 5),
      ],
      now,
    )

    expect(points).toEqual([
      { time: '2026-12-06T08:00:00.000Z', bikes: 3, docks: 10 },
      { time: '2026-12-06T09:00:00.000Z', bikes: 4, docks: 10 },
      { time: '2026-12-06T10:00:00.000Z', bikes: 5, docks: 10 },
    ])
  })
})

describe('GET /api/history', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('asks for one station, and caches the answer ten minutes', async () => {
    const fetch = vi.fn(async () => Response.json({ values: [] }))
    vi.stubGlobal('fetch', fetch)

    const response = await GET(new Request('https://velib.example/api/history?station=1001'))

    const called = new URL(fetch.mock.calls[0][0])
    expect(called.searchParams.get('number__eq')).toBe('1001')
    expect(await response.json()).toEqual({ station: 1001, points: [] })
    expect(response.headers.get('CDN-Cache-Control')).toContain('s-maxage=600')
  })

  it('refuses anything but a station number', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)

    const response = await GET(new Request('https://velib.example/api/history?station=1%20OR%201'))

    expect(response.status).toBe(400)
    expect(fetch).not.toHaveBeenCalled()
  })
})
