import { language, onLanguageChange, t, type MessageKey } from './index.ts'

/** The current language, as Svelte state. */
export const current = $state({ language: language() })
onLanguageChange(() => {
  current.language = language()
})

/** t() for Svelte markup: the text follows the language when it changes. */
export function tr(key: MessageKey, vars: Record<string, string | number> = {}): string {
  // Reading the language makes Svelte run this again when it changes.
  void current.language
  return t(key, vars)
}
