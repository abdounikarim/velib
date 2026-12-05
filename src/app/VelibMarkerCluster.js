import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { VelibMap } from './VelibMap.js'
import { VelibMarker } from './VelibMarker.js'

export const VelibMarkerCluster = {
  clusterer: null,
  init() {
    VelibMarkerCluster.clusterer = new MarkerClusterer({
      map: VelibMap.map,
      markers: VelibMarker.locations,
    })

    return VelibMarkerCluster.clusterer
  },
}
