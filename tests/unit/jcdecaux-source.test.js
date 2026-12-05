import { afterEach, describe, it, expect, vi } from 'vitest'
import { JcDecauxSource } from '../../src/app/sources/jcdecaux-source.ts'

describe('JcDecauxSource', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('builds the Lyon stations URL with the API key', () => {
    const url = new URL(new JcDecauxSource('my key').url())
    expect(url.origin + url.pathname).toBe('https://api.jcdecaux.com/vls/v1/stations')
    expect(url.searchParams.get('contract')).toBe('Lyon')
    expect(url.searchParams.get('apiKey')).toBe('my key')
  })

  it('returns the stations of the response', async () => {
    const stations = [{ number: 1, name: 'BELLECOUR' }]
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(stations)))
    vi.stubGlobal('fetch', fetch)

    await expect(new JcDecauxSource('key').fetchStations()).resolves.toEqual(stations)
    expect(fetch).toHaveBeenCalledOnce()
  })

  it('throws when the API answers with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 403 })))

    await expect(new JcDecauxSource('key').fetchStations()).rejects.toThrow('HTTP 403')
  })
})
