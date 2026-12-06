// Small DOM helpers.
import { reducedMotion } from './motion.ts'

/** The element with this id. Throws when the page does not have it. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (!element) {
    throw new Error(`#${id} is missing from the page`)
  }
  return element as T
}

/** Scrolls the page smoothly to the top of an element. */
export function scrollToElement(element: Element) {
  const top = element.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' })
}
