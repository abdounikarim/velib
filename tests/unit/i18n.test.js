import { afterEach, describe, it, expect } from 'vitest'
import { initLanguage, language, setLanguage, t, translatePage } from '../../src/app/i18n/index.ts'
import { de } from '../../src/app/i18n/de.ts'
import { en } from '../../src/app/i18n/en.ts'
import { es } from '../../src/app/i18n/es.ts'
import { fr } from '../../src/app/i18n/fr.ts'
import { nl } from '../../src/app/i18n/nl.ts'

const others = { en, es, nl, de }

afterEach(() => {
  setLanguage('fr')
  localStorage.clear()
  document.body.innerHTML = ''
})

describe('catalogs', () => {
  it.each(Object.keys(others))('give every French text in %s too', (lang) => {
    expect(Object.keys(others[lang]).sort()).toEqual(Object.keys(fr).sort())
  })

  it('keep the placeholders of each text', () => {
    const placeholders = (message) =>
      JSON.stringify(message)
        .match(/\{\w+\}/g)
        ?.sort()
        .filter((p, i, all) => all.indexOf(p) === i) ?? []
    for (const [lang, catalog] of Object.entries(others)) {
      for (const key of Object.keys(fr)) {
        expect(placeholders(catalog[key]), `${lang} ${key}`).toEqual(placeholders(fr[key]))
      }
    }
  })
})

describe('t', () => {
  it('speaks French by default', () => {
    expect(language()).toBe('fr')
    expect(t('button.book')).toBe('Réserver')
  })

  it('fills in placeholders', () => {
    expect(t('slideshow.position', { n: 2, total: 6 })).toBe('2 sur 6')
  })

  it('picks the plural form of the language', () => {
    expect(t('list.bikes', { count: 0 })).toBe('0 vélo disponible')
    expect(t('list.bikes', { count: 2 })).toBe('2 vélos disponibles')
    setLanguage('en')
    expect(t('list.bikes', { count: 0 })).toBe('0 bikes available')
    expect(t('list.bikes', { count: 1 })).toBe('1 bike available')
  })
})

describe('plural forms', () => {
  it.each([
    ['es', 1, '1 bicicleta disponible'],
    ['es', 3, '3 bicicletas disponibles'],
    ['nl', 1, '1 fiets beschikbaar'],
    ['nl', 0, '0 fietsen beschikbaar'],
    ['de', 1, '1 Fahrrad verfügbar'],
    ['de', 2, '2 Fahrräder verfügbar'],
  ])('%s with %i bikes', (lang, count, text) => {
    setLanguage(lang)
    expect(t('list.bikes', { count })).toBe(text)
  })
})

describe('setLanguage', () => {
  it('translates the page and remembers the choice', () => {
    document.body.innerHTML =
      '<h1 data-i18n="page.title">Réservation de vélibs</h1>' +
      '<button data-i18n-attr="aria-label:nav.menu; title:nav.closeMenu"></button>'

    setLanguage('en')

    expect(document.querySelector('h1').textContent).toBe('Bike booking')
    expect(document.querySelector('button').getAttribute('aria-label')).toBe('Menu')
    expect(document.querySelector('button').getAttribute('title')).toBe('Close the menu')
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('Bike booking')
    expect(localStorage.getItem('lang')).toBe('en')
  })

  it('leaves elements without a translation alone', () => {
    document.body.innerHTML = '<p>Velib</p>'
    translatePage()
    expect(document.querySelector('p').textContent).toBe('Velib')
  })
})

describe('initLanguage', () => {
  it('lists each language with its flag and its own name', () => {
    const select = document.createElement('select')

    initLanguage(select)

    const options = [...select.options].map((option) => [option.value, option.text, option.lang])
    expect(options).toEqual([
      ['fr', '🇫🇷 Français', 'fr'],
      ['en', '🇬🇧 English', 'en'],
      ['es', '🇪🇸 Español', 'es'],
      ['nl', '🇳🇱 Nederlands', 'nl'],
      ['de', '🇩🇪 Deutsch', 'de'],
    ])
  })
})
