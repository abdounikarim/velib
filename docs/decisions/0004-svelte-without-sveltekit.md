# 0004. Write the interface with Svelte 5, without SvelteKit

- Status: accepted
- Date: 2026-12-05

## Context

After jQuery and Materialize were removed, the interface was plain TypeScript building HTML
strings. Each screen updated the page by hand, which made the station panel, the list and the
reservation hard to keep in step.

## Options

1. **Keep plain TypeScript**: no dependency, but more code for each screen, and escaping to get
   right by hand.
2. **Svelte 5 alone**, mounted by Vite: components and runes (`$state`, `$derived`), compiled to
   small JavaScript, no server needed.
3. **SvelteKit**: routing, server rendering and adapters; more than a two-page site needs, and
   it would replace the Vite set-up and the Vercel Functions in `api/`.
4. **React or Vue**: larger runtimes for the same result.

## Decision

Svelte 5 without SvelteKit (chosen by the project owner): `src/main.ts` mounts `App.svelte`;
shared state lives in small stores (`src/app/ui.svelte.ts`, `favorites.svelte.ts`).

## Consequences

- Svelte escapes text by default; the Content Security Policy forbids inline scripts and styles.
- Two pages stay two HTML files (`index.html`, `mentions.html`); no router.
