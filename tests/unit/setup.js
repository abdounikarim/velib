// The unit tests run in a French browser: the app starts in the browser's language.
Object.defineProperty(navigator, 'languages', { value: ['fr-FR', 'fr'], configurable: true })
