/** The mobile menu: a button opens the links in a modal panel (B16). */
export function initMenu() {
  const button = document.getElementById('menuButton')
  const menu = document.getElementById('nav-mobile') as HTMLDialogElement | null
  if (!button || !menu) return

  button.addEventListener('click', () => {
    menu.showModal()
    button.setAttribute('aria-expanded', 'true')
  })
  menu.addEventListener('close', () => {
    button.setAttribute('aria-expanded', 'false')
  })
  document.getElementById('menuClose')?.addEventListener('click', () => menu.close())
  menu.addEventListener('click', (event) => {
    // A link was followed, or the backdrop around the panel was clicked.
    if (event.target === menu || (event.target as Element).closest('a')) menu.close()
  })
}
