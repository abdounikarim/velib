var VelibMap = {
  zoom: 13,
  lat: 45.7621258,
  lng: 4.8576067,
  locations: [],
  initMap: function () {
    VelibMap.map = new google.maps.Map(document.getElementById('map'), {
      zoom: VelibMap.zoom,
      center: {
        lat: VelibMap.lat,
        lng: VelibMap.lng,
      },
    })
    return VelibMap.map
  },
}

// Shared as a global until the app is split into ES modules.
window.VelibMap = VelibMap
