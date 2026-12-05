import { importLibrary, setOptions } from '@googlemaps/js-api-loader'

export const VelibMap = {
  zoom: 13,
  lat: 45.7621258,
  lng: 4.8576067,
  map: null as google.maps.Map | null,
  /** Resolves once the map is shown. Markers must wait for it. */
  ready: null as Promise<google.maps.Map> | null,
  initMap(): Promise<google.maps.Map> {
    VelibMap.ready ??= VelibMap.load()
    return VelibMap.ready
  },
  async load(): Promise<google.maps.Map> {
    const element = document.getElementById('map')
    if (!element) {
      throw new Error('The map element is missing')
    }
    setOptions({ key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY, v: 'weekly' })
    const { Map } = await importLibrary('maps')
    await importLibrary('marker')
    VelibMap.map = new Map(element, {
      // Advanced markers need a map ID. Google's demo ID until it is configurable.
      mapId: 'DEMO_MAP_ID',
      zoom: VelibMap.zoom,
      center: {
        lat: VelibMap.lat,
        lng: VelibMap.lng,
      },
    })
    return VelibMap.map
  },
}
