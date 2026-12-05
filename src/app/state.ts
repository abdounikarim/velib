// Application state, apart from what is on screen. The reservation lives in
// sessionStorage so that it survives a page reload.
import type { Station } from './types.ts'

export interface Reservation {
  /** Name of the reserved station. */
  station: string
  /** When the reservation started, in milliseconds since the epoch. */
  startedAt: number
}

export const state = {
  /** The stations from the last successful request. */
  stations: [] as Station[],

  /** The reservation in progress or expired, if any. */
  reservation(): Reservation | null {
    const station = sessionStorage.getItem('station')
    const startedAt = Number(sessionStorage.getItem('date'))
    return station && startedAt ? { station, startedAt } : null
  },

  isReserved(stationName: string): boolean {
    return state.reservation()?.station === stationName
  },

  /** Records a reservation and the number of bikes left at its station. */
  reserve(stationName: string, startedAt: number, bikesLeft: number) {
    sessionStorage.setItem('date', String(startedAt))
    sessionStorage.setItem('station', stationName)
    sessionStorage.setItem('bikes', String(bikesLeft))
  },
}
