import { describe, expect, it } from 'vitest'
import { CITIES, cityFrom, cityQuery } from '../../src/app/city.ts'

describe('city', () => {
  it('reads the city from the page address first, then from the last choice', () => {
    expect(cityFrom('?city=nantes', 'dublin').id).toBe('nantes')
    expect(cityFrom('', 'dublin').id).toBe('dublin')
    expect(cityFrom('', null).id).toBe('lyon')
  })

  it('falls back to Lyon for a city it does not know', () => {
    expect(cityFrom('?city=atlantis', null).id).toBe('lyon')
  })

  it('keeps the address of Lyon without a city', () => {
    expect(cityQuery('lyon')).toBe('')
    expect(cityQuery('nantes')).toBe('?city=nantes')
  })

  it('knows each city once, with its feed and credit', () => {
    const ids = CITIES.map((city) => city.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const city of CITIES) {
      expect(city.feed).toMatch(/^https:\/\//)
      expect(city.credit.url).toMatch(/^https:\/\//)
      expect(city.center).toHaveLength(2)
    }
  })
})
