export const VelibMap = {
  zoom: 13,
  lat: 45.7621258,
  lng: 4.8576067,
  locations: [],
  map: null,
  initMap() {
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

// Google Maps calls VelibMap.initMap by name, see index.html.
window.VelibMap = VelibMap
