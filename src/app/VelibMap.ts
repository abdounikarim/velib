export const VelibMap = {
  zoom: 13,
  lat: 45.7621258,
  lng: 4.8576067,
  map: null as google.maps.Map | null,
  initMap() {
    const element = document.getElementById('map')
    if (!element) {
      throw new Error('The map element is missing')
    }
    VelibMap.map = new google.maps.Map(element, {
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
