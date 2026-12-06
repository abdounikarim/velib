import { ui } from './ui.svelte.ts'

/**
 * Shows a message in the page's notice dialog (components/Notice.svelte),
 * in place of alert(): it does not block the page, and its look follows the app.
 */
export function showNotice(message: string) {
  ui.notice = message
}
