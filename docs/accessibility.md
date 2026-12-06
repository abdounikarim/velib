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
- The map tiles are pictures: street names on them are not read out. Each station's
  address is given as text.
- A manual check with a screen reader is still to do: see the script below.

## Accessibility statement

`accessibilite.html` tells users what is done, what is not, and how to report a
problem. Keep it in step with this page. It claims no conformance until a full
audit has been made.

## Screen reader test script

Run it with NVDA and Firefox on Windows, and VoiceOver and Safari on an iPhone,
before a release that changes the interface. Note each step that fails in an
issue.

1. Open the home page: the title and the help are read; the skip link leads to
   the content.
2. Unfold "Comment ça marche ?" with the keyboard: the four steps and the pin
   colors are read.
3. Switch to the list, type "bellecour" in its search: the number of stations
   found is announced.
4. Open a station from the list: its name, bikes (electric ones too), free docks
   and state are read in order; the favorite star says whether it is pressed.
5. Book: the simulation notice is read, then type a name to sign and confirm;
   the countdown in the footer is announced.
6. Find the nearest bike, then search an address: the result is announced.
7. Change the language, then the city: the page is read in the new language,
   and the new city's stations load.
8. Turn on reduced motion and the dark theme: nothing moves, everything stays
   readable.
