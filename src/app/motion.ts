// Animation lengths that respect the "reduce motion" setting.

export function reducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** The duration to use for an animation: none when users asked for less motion. */
export function duration(ms: number): number {
  return reducedMotion() ? 0 : ms
}

/** Screens narrower than this show the map full screen, and the panels in a sheet over it. */
export const NARROW_SCREEN_PX = 600

export function isNarrowScreen(): boolean {
  return document.documentElement.clientWidth < NARROW_SCREEN_PX
}
