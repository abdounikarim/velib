import { LeafletMapProvider } from './maps/leaflet-map-provider.ts'
import type { MapProvider } from './maps/map-provider.ts'
import { city } from './city.ts'

let shown: () => void
/** Resolves once the map is shown. Markers must wait for it (B18). */
const ready = new Promise<void>((resolve) => (shown = resolve))

export const VelibMap = {
  zoom: 13,
  lat: city.center[0],
  lng: city.center[1],
  provider: new LeafletMapProvider() as MapProvider,
  ready,
  loading: false,
  /** Shows the map in this element, once. */
  async initMap(element: HTMLElement) {
    if (VelibMap.loading) return
    VelibMap.loading = true
    await VelibMap.provider.load(element, {
      center: { lat: VelibMap.lat, lng: VelibMap.lng },
      zoom: VelibMap.zoom,
    })
    shown()
  },
}
