import { describe, it, expect } from 'vitest'
import { byId } from '../../src/app/dom.ts'

describe('byId', () => {
  it('finds an element, or says which one is missing', () => {
    document.body.innerHTML = '<div id="map"></div>'
    expect(byId('map').id).toBe('map')
    expect(() => byId('infos')).toThrow('#infos is missing from the page')
  })
})
