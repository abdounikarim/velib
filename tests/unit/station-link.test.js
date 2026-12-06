import { describe, expect, it } from 'vitest'
import { stationHash, stationIdFromHash, stationUrl } from '../../src/app/station-link.ts'

describe('station links', () => {
  it('reads the station number from the hash', () => {
    expect(stationIdFromHash('#station=10001')).toBe('#10001')
    expect(stationIdFromHash('#station=%2010002')).toBe('#10002')
  })

  it('ignores other hashes', () => {
    expect(stationIdFromHash('')).toBeNull()
    expect(stationIdFromHash('#map')).toBeNull()
    expect(stationIdFromHash('#station=')).toBeNull()
    expect(stationIdFromHash('#station=%E0%A4%A')).toBeNull()
  })

  it('builds the hash and the full link from the marker id', () => {
    expect(stationHash('#10001')).toBe('#station=10001')
    const page = { origin: 'https://velib.example', pathname: '/', search: '' }
    expect(stationUrl('#10001', page)).toBe('https://velib.example/#station=10001')
    expect(stationUrl('#5', { ...page, search: '?city=nantes' })).toBe(
      'https://velib.example/?city=nantes#station=5',
    )
  })

  it('round-trips', () => {
    expect(stationIdFromHash(stationHash('#10003'))).toBe('#10003')
  })
})
