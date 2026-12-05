# Accessibility

Target: WCAG 2.2 level AA.

## Automated checks

`tests/e2e/wcag.spec.js` runs [axe-core](https://github.com/dequelabs/axe-core) with
the WCAG 2.0, 2.1 and 2.2 A and AA rules on the home page, the station panel and
reservation block, the station list, the message dialog, the mobile menu and the
legal notice. Any violation fails the end-to-end tests.

The map itself (`#map`) is left out: its markup comes from Leaflet.

## What the app does

- Text and controls meet the AA contrast ratios: the brand and button colors are
  dark enough for white text, and the station panels use dark text on their light
  colors.
- Links inside a text are underlined, not only colored.
- Every image has an alt text, or an empty one when it is decorative; icons are
  hidden from screen readers.
- Zoom is allowed, and the keyboard focus is always visible.
- A skip link leads to the content, which is in a `<main>` landmark.
- The station list gives keyboard and screen reader users the same access to the
  stations as the map, with a search field.
- Messages appear in a native `<dialog>`; status changes (loading, stale data,
  list count) are announced.
- The signature can be typed instead of drawn (success criterion 2.5.7, dragging
  movements).
- Animations and smooth scrolling stop when the user asks for reduced motion.
- The page language follows the language menu, and each language name in the menu
  carries its own `lang`.

## Known limits

- On the map, station pins and clusters can be reached with the keyboard, but with
  hundreds of stations the station list is the practical way to them.
- The slideshow images contain French text; their alt texts are translated.
- A manual check with a screen reader (NVDA, VoiceOver) is still to do.
