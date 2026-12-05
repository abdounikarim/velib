var VelibMarkerCluster = {
  clusterer: null,
  init: function () {
    VelibMarkerCluster.clusterer = new markerClusterer.MarkerClusterer({
      map: VelibMap.map,
      markers: VelibMarker.locations,
    })

    return VelibMarkerCluster.clusterer
  },
}

// Shared as a global until the app is split into ES modules.
window.VelibMarkerCluster = VelibMarkerCluster
