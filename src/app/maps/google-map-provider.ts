import { importLibrary, setOptions } from '@googlemaps/js-api-loader'
import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { pinColors } from '../station.ts'
import type { LatLng, MapMarker, MapProvider, MarkerState } from './map-provider.ts'

class GoogleMapMarker implements MapMarker {
  readonly element: google.maps.marker.AdvancedMarkerElement

  constructor(position: LatLng, title: string) {
    this.element = new google.maps.marker.AdvancedMarkerElement({ position, title })
  }

  /** The reserved station gets a bigger pin that bounces. */
  setState(state: MarkerState) {
    const pin = new google.maps.marker.PinElement({
      ...pinColors(state),
      scale: state === 'reserved' ? 1.3 : 1,
    })
    pin.element.dataset.state = state
    pin.element.classList.toggle('marker-reserved', state === 'reserved')
    this.element.content = pin.element
  }

  onClick(handler: () => void) {
    this.element.addEventListener('gmp-click', handler)
  }
}

/** Google Maps, with advanced markers and marker clustering. */
export class GoogleMapProvider implements MapProvider {
  private map: google.maps.Map | null = null

  constructor(
    private readonly apiKey: string,
    /** Advanced markers need a map ID, created in the Google Cloud console. */
    private readonly mapId: string,
  ) {}

  async load(element: HTMLElement, options: { center: LatLng; zoom: number }) {
    setOptions({ key: this.apiKey, v: 'weekly' })
    const { Map } = await importLibrary('maps')
    await importLibrary('marker')
    this.map = new Map(element, { ...options, mapId: this.mapId })
  }

  addMarker(position: LatLng, title: string): MapMarker {
    // The clusterer puts the markers on the map.
    return new GoogleMapMarker(position, title)
  }

  cluster(markers: MapMarker[]) {
    new MarkerClusterer({
      map: this.map,
      markers: markers.map((marker) => (marker as GoogleMapMarker).element),
    })
  }
}
