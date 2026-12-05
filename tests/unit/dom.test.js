import { afterEach, describe, it, expect, vi } from 'vitest'
import { byId, escapeHtml, fadeOut, html } from '../../src/app/dom.ts'

describe('escapeHtml', () => {
  it('escapes the characters that HTML gives a meaning to', () => {
    expect(escapeHtml(`<img src=x onerror="a('b')"> & co`)).toBe(
      '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt; &amp; co',
    )
  })
})

describe('html', () => {
  it('builds an element from markup', () => {
    const element = html('  <p id="x"><b>Texte</b></p>  ')
    expect(element.tagName).toBe('P')
    expect(element.id).toBe('x')
    expect(element.textContent).toBe('Texte')
  })
})

describe('byId', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('finds an element, or says which one is missing', () => {
    document.body.innerHTML = '<div id="map"></div>'
    expect(byId('map').id).toBe('map')
    expect(() => byId('infos')).toThrow('#infos is missing from the page')
  })
})

describe('fadeOut', () => {
  it('calls done at once when animations are not available', () => {
    const element = document.createElement('div')
    element.animate = undefined
    const done = vi.fn()

    fadeOut(element, 800, done)

    expect(done).toHaveBeenCalledOnce()
  })
})
