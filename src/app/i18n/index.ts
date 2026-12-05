// Translations: t() for texts in code, data-i18n attributes for the page.
import { de } from './de.ts'
import { en } from './en.ts'
import { es } from './es.ts'
import { fr, type MessageKey, type Messages } from './fr.ts'
import { nl } from './nl.ts'

export type { MessageKey }

export const LANGUAGES = {
  fr: 'Français',
  en: 'English',
  es: 'Español',
  nl: 'Nederlands',
  de: 'Deutsch',
} as const
export type Language = keyof typeof LANGUAGES

/** Shown before each language name in the menu: the name stays, since a flag is a country. */
export const FLAGS: Record<Language, string> = {
  fr: '🇫🇷',
  en: '🇬🇧',
  es: '🇪🇸',
  nl: '🇳🇱',
  de: '🇩🇪',
}

const catalogs: Record<Language, Messages> = { fr, en, es, nl, de }
const LOCALES: Record<Language, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
  es: 'es-ES',
  nl: 'nl-NL',
  de: 'de-DE',
}
const STORAGE_KEY = 'lang'

function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && value in LANGUAGES
}

function storedLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLanguage(stored)) return stored
  } catch {
    // Storage may be unavailable: fall back to French.
  }
  return 'fr'
}

let current: Language = storedLanguage()
const listeners: Array<() => void> = []

export function language(): Language {
  return current
}

/** The locale for dates and numbers in the current language. */
export function locale(): string {
  return LOCALES[current]
}

/** The text for a key, with {name} placeholders filled in. */
export function t(key: MessageKey, vars: Record<string, string | number> = {}): string {
  const message = catalogs[current][key] ?? fr[key]
  let text: string
  if (typeof message === 'string') {
    text = message
  } else {
    const category = new Intl.PluralRules(LOCALES[current]).select(Number(vars.count ?? 0))
    text = message[category] ?? message.other
  }
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
}

/**
 * Translates the page: data-i18n sets an element's text, data-i18n-attr
 * sets attributes, written "aria-label:nav.menu; alt:slideshow.alt1".
 */
export function translatePage(root: ParentNode = document) {
  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n as MessageKey)
  }
  for (const element of root.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    for (const pair of (element.dataset.i18nAttr ?? '').split(';')) {
      const [attribute, key] = pair.split(':').map((part) => part.trim())
      if (attribute && key) element.setAttribute(attribute, t(key as MessageKey))
    }
  }
  document.documentElement.lang = current
  document.title = t('page.title')
}

/** Calls the listener each time the language changes. */
export function onLanguageChange(listener: () => void) {
  listeners.push(listener)
}

export function setLanguage(next: Language) {
  current = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // The choice then only lasts for this page.
  }
  translatePage()
  for (const listener of listeners) listener()
}

/** Fills the language menu and translates the page in the stored language. */
export function initLanguage(select: HTMLSelectElement | null) {
  if (select) {
    select.replaceChildren(
      ...Object.entries(LANGUAGES).map(([code, name]) => {
        const option = document.createElement('option')
        option.value = code
        option.text = `${FLAGS[code as Language]} ${name}`
        option.selected = code === current
        option.lang = code
        return option
      }),
    )
    select.addEventListener('change', () => {
      if (isLanguage(select.value)) setLanguage(select.value)
    })
  }
  translatePage()
}
