// Translations: t() for texts in code, tr() (reactive.svelte.ts) in components.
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

/**
 * The language to start in: the one users chose, else the first of their
 * browser's languages that the app speaks, else French.
 */
export function initialLanguage(
  stored: string | null,
  browserLanguages: readonly string[],
): Language {
  if (isLanguage(stored)) return stored
  for (const tag of browserLanguages) {
    const code = tag.split('-')[0].toLowerCase()
    if (isLanguage(code)) return code
  }
  return 'fr'
}

function storedLanguage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage may be unavailable: the browser's languages decide.
    return null
  }
}

let current: Language = initialLanguage(storedLanguage(), globalThis.navigator?.languages ?? [])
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
  for (const listener of listeners) listener()
}

/** The language menu's options: each language with its flag and its own name. */
export function languageOptions(): Array<{ code: Language; label: string }> {
  return Object.entries(LANGUAGES).map(([code, name]) => ({
    code: code as Language,
    label: `${FLAGS[code as Language]} ${name}`,
  }))
}
