// Small DOM helpers that replace what the app used from jQuery.

/** The element with this id. Throws when the page does not have it. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (!element) {
    throw new Error(`#${id} is missing from the page`)
  }
  return element as T
}

/** Builds elements from trusted HTML: never pass text from the API. */
export function html(markup: string): HTMLElement {
  const template = document.createElement('template')
  template.innerHTML = markup.trim()
  return template.content.firstElementChild as HTMLElement
}

/** Escapes text to put it in HTML. */
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function reducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Fades an element in. */
export function fadeIn(element: HTMLElement, duration: number) {
  if (reducedMotion() || !element.animate) return
  element.animate([{ opacity: 0 }, { opacity: 1 }], { duration })
}

/** Fades an element out, then calls done. */
export function fadeOut(element: HTMLElement, duration: number, done: () => void) {
  if (reducedMotion() || !element.animate) {
    done()
    return
  }
  const animation = element.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration,
    fill: 'forwards',
  })
  animation.onfinish = done
}

/** Scrolls the page smoothly to the top of an element. */
export function scrollToElement(element: Element) {
  const top = element.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' })
}
