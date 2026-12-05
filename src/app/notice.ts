/**
 * Shows a message in the page's <dialog id="notice">, in place of alert():
 * it does not block the page, and its look follows the app.
 */
export function showNotice(message: string) {
  const dialog = document.getElementById('notice') as HTMLDialogElement | null
  const text = document.getElementById('noticeMessage')
  if (!dialog || !text) return
  text.textContent = message
  if (!dialog.open) dialog.showModal()
}
