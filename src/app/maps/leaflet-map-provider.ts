import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { DivIcon, Map as LeafletMap, Marker, TileLayer, type Layer } from 'leaflet'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import { t } from '../i18n/index.ts'
import type { LatLng, MapMarker, MapProvider, MarkerState } from './map-provider.ts'

/** OpenStreetMap tiles: free, no key, attribution required. */
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/**
 * A pin in the station color, drawn in CSS (see .station-pin and its
 * data-state), with the number of available bikes in it.
 */
function pinIcon(state: MarkerState, count: number | null): DivIcon {
  const size = state === 'reserved' ? 36 : 28
  const label = count === null ? '' : `<span class="station-pin-count">${count}</span>`
  return new DivIcon({
    className: 'station-marker',
    html: `<span class="station-pin${state === 'reserved' ? ' marker-reserved' : ''}" data-state="${state}">${label}</span>`,
    iconSize: [size, size],
    // The tip of the pin is on the station.
    iconAnchor: [size / 2, size],
  })
}

export class LeafletMapMarker implements MapMarker {
  readonly marker: Marker
  state: MarkerState | null = null
  count: number | null = null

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
    this.marker.setIcon(pinIcon(state, this.count))
  }

  setCount(count: number) {
    if (count === this.count) return
    this.count = Math.max(0, Math.floor(count))
    if (this.state !== null) this.marker.setIcon(pinIcon(this.state, this.count))
  }

  onClick(handler: () => void) {
    this.marker.on('click', handler)
  }
}

/** Leaflet with OpenStreetMap tiles and marker clustering: no API key. */
export class LeafletMapProvider implements MapProvider {
  private map: LeafletMap | null = null
  private group: MarkerClusterGroup | null = null

  async load(element: HTMLElement, options: { center: LatLng; zoom: number }) {
    this.map = new LeafletMap(element, {
      center: [options.center.lat, options.center.lng],
      zoom: options.zoom,
    })
    new TileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(this.map)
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
    this.group = group
  }

  showOnly(markers: MapMarker[]) {
    if (!this.group) return
    this.group.clearLayers()
    this.group.addLayers(markers.map((marker) => (marker as LeafletMapMarker).marker))
  }

  fitTo(positions: LatLng[]) {
    if (positions.length === 0) return
    this.map?.fitBounds(
      positions.map((p) => [p.lat, p.lng] as [number, number]),
      { padding: [20, 20], maxZoom: 15 },
    )
  }

  reveal(marker: MapMarker) {
    const { marker: leafletMarker } = marker as LeafletMapMarker
    // The plugin's types follow Leaflet 2, as in cluster().
    const layer = leafletMarker as unknown as Parameters<MarkerClusterGroup['zoomToShowLayer']>[0]
    this.group?.zoomToShowLayer(layer, () => {
      this.map?.panTo(leafletMarker.getLatLng())
    })
  }
}
