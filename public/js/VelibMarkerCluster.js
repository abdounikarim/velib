var VelibMarkerCluster = {
    clusterer: null,
    init: function() {
        VelibMarkerCluster.clusterer = new markerClusterer.MarkerClusterer({
            map: VelibMap.map,
            markers: VelibMarker.locations
        });

        return VelibMarkerCluster.clusterer;
    },
};
