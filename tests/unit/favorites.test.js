import { afterEach, describe, it, expect } from 'vitest'
import { favorites } from '../../src/app/favorites.svelte.ts'

describe('favorites', () => {
  afterEach(() => {
    favorites.ids = []
    localStorage.clear()
  })

  it('adds a station, then takes it out', () => {
    favorites.toggle('#10001')
    expect(favorites.has('#10001')).toBe(true)

    favorites.toggle('#10001')
    expect(favorites.has('#10001')).toBe(false)
  })

  it('keeps them in the browser', () => {
    favorites.toggle('#10001')
    favorites.toggle('#10004')
    expect(JSON.parse(localStorage.getItem('favorites'))).toEqual(['#10001', '#10004'])
  })

  it('tells the account of each change, and takes its list', () => {
    const changes = []
    favorites.onToggle((id, added) => changes.push([id, added]))
    favorites.toggle('#10001')
    favorites.toggle('#10001')
    expect(changes).toEqual([
      ['#10001', true],
      ['#10001', false],
    ])

    favorites.replace(['#10004'])
    expect(favorites.has('#10004')).toBe(true)
    expect(JSON.parse(localStorage.getItem('favorites'))).toEqual(['#10004'])
  })
})
