// Confirming a reservation: what changes once users have signed.
import { state } from './state.ts'
import { bikesLeftAfterReservation } from './station.ts'
import type { StationMarker } from './types.ts'
import { ui } from './ui.svelte.ts'
import { VelibMarker } from './VelibMarker.ts'

export function confirmReservation(marker: StationMarker) {
  // The block fades out: a second click meanwhile does nothing more.
  if (!ui.booking) return
  // The station of the previous reservation, if any, looks normal again.
  VelibMarker.stop()
  state.reserve(marker.name, Date.now(), bikesLeftAfterReservation(marker.available_bikes))
  ui.reservation = state.reservation()
  VelibMarker.check(marker)
  ui.booking = false
}
