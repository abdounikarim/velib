import { GoogleMapProvider } from './maps/google-map-provider.ts'
import type { MapProvider } from './maps/map-provider.ts'

export const VelibMap = {
  zoom: 13,
  lat: 45.7621258,
  lng: 4.8576067,
  provider: new GoogleMapProvider(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID',
  ) as MapProvider,
  /** Resolves once the map is shown. Markers must wait for it. */
  ready: null as Promise<void> | null,
  initMap(): Promise<void> {
    VelibMap.ready ??= VelibMap.load()
    return VelibMap.ready
  },
  async load() {
    const element = document.getElementById('map')
    if (!element) {
      throw new Error('The map element is missing')
    }
    await VelibMap.provider.load(element, {
      center: { lat: VelibMap.lat, lng: VelibMap.lng },
      zoom: VelibMap.zoom,
    })
  },
}
