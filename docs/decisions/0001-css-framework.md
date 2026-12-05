# 0001. Replace Materialize with Tailwind CSS

- Status: accepted
- Date: 2026-12-05

## Context

The app is styled with Materialize CSS 0.100.1 (2017). The project is no
longer maintained, and its JavaScript part needs jQuery. The app uses it for:

- the 12-column grid (`row`, `col s12 m6 l4`…) and helpers (`center-align`, `hide-on-med-and-down`);
- its color classes (`light-blue lighten-1`, `green accent-3`…);
- buttons (`btn`, `waves-effect`), cards (`card-panel`) and the progress bar;
- two JavaScript widgets: the mobile side menu (`sideNav`) and the carousel, which
  has bug B16.

`css/style.css` adds about 175 lines on top of it.

## Options

1. **Plain modern CSS**: custom properties, grid and flexbox, no dependency.
   Fully under control, but every component (menu, carousel, buttons) and the
   design tokens must be written and documented by hand.
2. **Tailwind CSS 4**: utility classes in the HTML, design tokens in CSS
   (`@theme`), only the classes in use end up in the build. First-class Vite
   plugin (`@tailwindcss/vite`, Vite 5 to 8). No JavaScript widgets: the menu
   and the carousel are written in the app, which also removes the jQuery
   dependency they bring.
3. **A component framework** (Bootstrap 5, Bulma): ready-made components, but
   it swaps one framework look for another, and Bootstrap's widgets bring their
   own JavaScript.

## Decision

Tailwind CSS 4, through `@tailwindcss/vite` (chosen by the project owner).

- Design tokens (the app's blues, greens and reds, the fonts) live in `@theme`
  in `src/styles.css`.
- The markup uses utility classes; small reusable pieces (button, panel) get a
  component class with `@apply` only where the same class list repeats.
- The mobile menu and the carousel are rewritten as small TypeScript modules
  with native elements (`<dialog>`, `<button>`, `scroll-snap`), keyboard
  accessible.

## Migration plan

Each step keeps the app working and its tests green:

- 63: install Tailwind next to Materialize, move the page layout from the
  Materialize grid to Tailwind grid and flexbox.
- 64: mobile menu and carousel without Materialize (fixes B16).
- 65: buttons, station panel, reservation block and messages without
  Materialize classes.
- 66: remove Materialize (CSS, JavaScript and the package).

## Consequences

- One dev dependency more (`tailwindcss`, `@tailwindcss/vite`), one less
  runtime library (Materialize), and jQuery loses its last reason to stay
  (step 67).
- The look changes slightly: the target is the same colors and layout, not a
  pixel-perfect copy of Materialize.
- Contributors need to know Tailwind's utility classes; the official
  documentation and editor plugin cover it.
