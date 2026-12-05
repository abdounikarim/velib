import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'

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
