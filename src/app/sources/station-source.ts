import type { Station } from '../types.ts'

/** Where station data comes from. The app only knows this interface. */
export interface StationSource {
  /** Returns every station, or throws when the data cannot be loaded. */
  fetchStations(): Promise<Station[]>
}
