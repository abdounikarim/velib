import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { DivIcon, Map as LeafletMap, Marker, TileLayer, type Layer } from 'leaflet'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import { t } from '../i18n/index.ts'
import { pinColors } from '../station.ts'
import type { LatLng, MapMarker, MapProvider, MarkerState } from './map-provider.ts'

/** OpenStreetMap tiles: free, no key, attribution required. */
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/** A pin in the station color, drawn in CSS (see .station-pin). */
function pinIcon(state: MarkerState): DivIcon {
  const { background, borderColor } = pinColors(state)
  const size = state === 'reserved' ? 36 : 28
  return new DivIcon({
    className: 'station-marker',
    html: `<span class="station-pin${state === 'reserved' ? ' marker-reserved' : ''}" data-state="${state}" style="--pin-bg: ${background}; --pin-border: ${borderColor}"></span>`,
    iconSize: [size, size],
    // The tip of the pin is on the station.
    iconAnchor: [size / 2, size],
  })
}

export class LeafletMapMarker implements MapMarker {
  readonly marker: Marker
  state: MarkerState | null = null

  constructor(
    position: LatLng,
    readonly title: string,
  ) {
    // keyboard: the marker can be focused and opened with Enter.
    this.marker = new Marker([position.lat, position.lng], { title, alt: title, keyboard: true })
  }

  /** The reserved station gets a bigger pin that bounces. */
  setState(state: MarkerState) {
    this.state = state
    this.marker.setIcon(pinIcon(state))
  }

  onClick(handler: () => void) {
    this.marker.on('click', handler)
  }
}

/** Leaflet with OpenStreetMap tiles and marker clustering: no API key. */
export class LeafletMapProvider implements MapProvider {
  private map: LeafletMap | null = null

  async load(element: HTMLElement, options: { center: LatLng; zoom: number }) {
    this.map = new LeafletMap(element, {
      center: [options.center.lat, options.center.lng],
      zoom: options.zoom,
    })
    new TileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(this.map)
    // Leaflet only follows the window's size, but the map also changes size
    // when the station panel opens next to it or the page's layout settles.
    // A stale size hides the markers outside the area it still thinks it shows.
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => this.map?.invalidateSize()).observe(element)
    }
    // The end-to-end tests read the map's state through it.
    if (import.meta.env.VITE_E2E) {
      ;(window as { __map?: LeafletMap }).__map = this.map
    }
  }

  addMarker(position: LatLng, title: string): MapMarker {
    const marker = new LeafletMapMarker(position, title)
    // The end-to-end tests read and click the markers through this list.
    if (import.meta.env.VITE_E2E) {
      const markers = ((window as { __markers?: LeafletMapMarker[] }).__markers ??= [])
      markers.push(marker)
    }
    // The cluster group puts the markers on the map.
    return marker
  }

  cluster(markers: MapMarker[]) {
    if (!this.map) return
    const group = new MarkerClusterGroup({
      clusterLabel: (cluster) => t('list.count', { count: cluster.getChildCount() }),
    })
    group.addLayers(markers.map((marker) => (marker as LeafletMapMarker).marker))
    // The plugin's types follow Leaflet 2: at run time it works with Leaflet 1.9 too.
    this.map.addLayer(group as unknown as Layer)
  }
}
