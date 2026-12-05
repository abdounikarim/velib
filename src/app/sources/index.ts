import { GbfsSource } from './gbfs-source.ts'
import { JcDecauxSource } from './jcdecaux-source.ts'
import type { StationSource } from './station-source.ts'

/**
 * The station source the build asks for: the keyless Vélo'v GBFS feed,
 * unless VITE_STATION_SOURCE is 'jcdecaux'.
 */
export function createStationSource(
  name: string | undefined,
  jcdecauxApiKey: string,
): StationSource {
  return name === 'jcdecaux' ? new JcDecauxSource(jcdecauxApiKey) : new GbfsSource()
}
