import { VelibInfo } from './VelibInfo.ts'
import { VelibMarkerCluster } from './VelibMarkerCluster.ts'
import { VelibOpenData } from './VelibOpenData.ts'
import { VelibReservation } from './VelibReservation.ts'
import type { Station, StationColor, StationMarker } from './types.ts'

export const VelibMarker = {
  locations: [] as StationMarker[],
  image: '',
  bgcolor: 'green' as StationColor,
  animate(marker: StationMarker) {
    marker.setAnimation(google.maps.Animation.BOUNCE)
  },
  check(marker: StationMarker) {
    const sessionStation = sessionStorage.getItem('station')
    const station = marker.name
    if (sessionStation == station) {
      marker.icon = 'https://maps.google.com/mapfiles/ms/icons/ltblue-dot.png'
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
    if (marker.status === 'OPEN' && marker.available_bikes > 0) {
      this.image = 'https://maps.google.com/mapfiles/ms/icons/green-dot.png'
      this.bgcolor = 'green'
      return this.image
    } else if (marker.status === 'OPEN' && marker.available_bikes == 0) {
      this.image = 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
      this.bgcolor = 'blue'
      return this.image
    } else {
      this.image = 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
      this.bgcolor = 'red'
      return this.image
    }
  },
  initMarkers() {
    VelibOpenData.locations.forEach((s) => {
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
    const sessionStation = sessionStorage.getItem('station')
    for (let i = 0; i < VelibMarker.locations.length; i++) {
      if (sessionStation == VelibMarker.locations[i].name) {
        VelibMarker.locations[i].setAnimation(null)
        VelibMarker.locations[i].icon = VelibMarker.locations[i].defaultIcon
      }
    }
  },
}
