// The unit tests run in a French browser: the app starts in the browser's language.
Object.defineProperty(navigator, 'languages', { value: ['fr-FR', 'fr'], configurable: true })

// DOM assertions for the component tests: toBeVisible(), toHaveTextContent()...
import '@testing-library/jest-dom/vitest'

// No animations in the tests: users who ask for less motion get none either
// (src/app/motion.ts), and happy-dom cannot play them.
const matchMedia = window.matchMedia.bind(window)
window.matchMedia = (query) =>
  query.includes('prefers-reduced-motion: reduce')
    ? { ...matchMedia(query), matches: true, media: query }
    : matchMedia(query)
