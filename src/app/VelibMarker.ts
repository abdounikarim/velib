import { VelibInfo } from './VelibInfo.ts'
import { VelibMarkerCluster } from './VelibMarkerCluster.ts'
import { VelibReservation } from './VelibReservation.ts'
import { state } from './state.ts'
import { markerIcon, stationColor } from './station.ts'
import type { Station, StationColor, StationMarker } from './types.ts'

export const VelibMarker = {
  locations: [] as StationMarker[],
  image: '',
  bgcolor: 'green' as StationColor,
  animate(marker: StationMarker) {
    marker.setAnimation(google.maps.Animation.BOUNCE)
  },
  check(marker: StationMarker) {
    if (state.isReserved(marker.name)) {
      marker.icon = markerIcon('reserved')
      VelibMarker.animate(marker)
    }
  },
  click(marker: StationMarker) {
    //Recharger les données au clic sur un marker
    //OpenData.getData();
    marker.addListener('click', () => {
      VelibInfo.show(marker)
      VelibReservation.destroyBlock()
      VelibReservation.checkStation(marker)
      VelibReservation.removeBike(marker)
    })
  },
  icon(marker: Pick<Station, 'status' | 'available_bikes'>) {
    this.bgcolor = stationColor(marker)
    this.image = markerIcon(this.bgcolor)
    return this.image
  },
  initMarkers() {
    state.stations.forEach((s) => {
      VelibMarker.icon(s)
      // The station data is stored on the marker itself.
      const marker = new google.maps.Marker({
        address: s.address,
        available_bike_stands: s.available_bike_stands,
        available_bikes: s.available_bikes,
        bike_stands: s.bike_stands,
        bonus: s.bonus,
        name: s.name,
        number: s.number,
        position: {
          lat: s.position['lat'],
          lng: s.position['lng'],
        },
        status: s.status,
        id: '#' + s.number,
        icon: VelibMarker.image,
        // Kept to restore the icon when a reservation ends.
        defaultIcon: VelibMarker.image,
        bgcolor: VelibMarker.bgcolor,
      } as google.maps.MarkerOptions) as StationMarker
      VelibMarker.check(marker)
      VelibMarker.click(marker)
      VelibMarker.locations.push(marker)
    })
    VelibMarkerCluster.init()
  },
  stop() {
    // The station of the previous reservation, if any, looks normal again.
    for (const marker of VelibMarker.locations) {
      if (state.isReserved(marker.name)) {
        marker.setAnimation(null)
        marker.icon = marker.defaultIcon
      }
    }
  },
}
