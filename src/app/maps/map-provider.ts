// What the app needs from a map, whatever the map library behind it.

export interface LatLng {
  lat: number
  lng: number
}

/** How a station marker looks: its station color, or reserved. */
export type MarkerState = 'green' | 'blue' | 'red' | 'reserved'

/** A marker on the map. */
export interface MapMarker {
  setState(state: MarkerState): void
  /** Shows the number of available bikes on the pin. */
  setCount(count: number): void
  onClick(handler: () => void): void
}

export interface MapProvider {
  /** Shows the map in the element. Resolves once markers can be added. */
  load(element: HTMLElement, options: { center: LatLng; zoom: number }): Promise<void>
  /** Creates a marker, shown once clustered. Only once load has resolved. */
  addMarker(position: LatLng, title: string): MapMarker
  /** Shows the markers on the map, grouped into clusters. */
  cluster(markers: MapMarker[]): void
  /** Shows only these markers, among those given to cluster(). */
  showOnly(markers: MapMarker[]): void
  /** Frames these places on the map. */
  fitTo(positions: LatLng[]): void
  /** Zooms in until the marker shows outside its cluster, and centers it. */
  reveal(marker: MapMarker): void
}
