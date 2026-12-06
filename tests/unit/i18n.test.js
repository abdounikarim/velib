import { afterEach, describe, it, expect } from 'vitest'
import {
  initialLanguage,
  language,
  languageOptions,
  setLanguage,
  t,
} from '../../src/app/i18n/index.ts'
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
    expect(t('nearby.found', { station: 'Part-Dieu', distance: '200 m' })).toBe(
      'Part-Dieu, à 200 m de vous',
    )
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
  it('switches the texts and remembers the choice', () => {
    setLanguage('en')

    expect(t('page.title')).toBe('Bike booking')
    expect(localStorage.getItem('lang')).toBe('en')
  })
})

describe('initialLanguage', () => {
  it('keeps the language users chose', () => {
    expect(initialLanguage('de', ['en-GB'])).toBe('de')
  })

  it('otherwise takes the first browser language the app speaks', () => {
    expect(initialLanguage(null, ['it-IT', 'es-ES', 'en'])).toBe('es')
    expect(initialLanguage('xx', ['nl-BE'])).toBe('nl')
  })

  it('falls back to French', () => {
    expect(initialLanguage(null, ['it', 'ja'])).toBe('fr')
    expect(initialLanguage(null, [])).toBe('fr')
  })
})

describe('languageOptions', () => {
  it('lists each language with its flag and its own name', () => {
    expect(languageOptions()).toEqual([
      { code: 'fr', label: '🇫🇷 Français' },
      { code: 'en', label: '🇬🇧 English' },
      { code: 'es', label: '🇪🇸 Español' },
      { code: 'nl', label: '🇳🇱 Nederlands' },
      { code: 'de', label: '🇩🇪 Deutsch' },
    ])
  })
})
