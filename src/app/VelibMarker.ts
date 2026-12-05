import { VelibInfo } from './VelibInfo.ts'
import { VelibMarkerCluster } from './VelibMarkerCluster.ts'
import { VelibReservation } from './VelibReservation.ts'
import { state } from './state.ts'
import { pinColors, stationColor } from './station.ts'
import type { StationMarker } from './types.ts'

export const VelibMarker = {
  locations: [] as StationMarker[],
  /** Shows the marker as reserved (bigger, other color, bouncing) or not. */
  setReserved(marker: StationMarker, reserved: boolean) {
    const pin = new google.maps.marker.PinElement({
      ...pinColors(reserved ? 'reserved' : marker.bgcolor),
      scale: reserved ? 1.3 : 1,
    })
    pin.element.dataset.state = reserved ? 'reserved' : marker.bgcolor
    pin.element.classList.toggle('marker-reserved', reserved)
    marker.element.content = pin.element
  },
  check(marker: StationMarker) {
    if (state.isReserved(marker.name)) {
      VelibMarker.setReserved(marker, true)
    }
  },
  click(marker: StationMarker) {
    marker.element.addEventListener('gmp-click', () => {
      VelibInfo.show(marker)
      VelibReservation.destroyBlock()
      VelibReservation.checkStation(marker)
      VelibReservation.removeBike(marker)
    })
  },
  initMarkers() {
    state.stations.forEach((s) => {
      const marker: StationMarker = {
        element: new google.maps.marker.AdvancedMarkerElement({
          position: { lat: s.position.lat, lng: s.position.lng },
          title: s.name,
        }),
        address: s.address,
        available_bike_stands: s.available_bike_stands,
        available_bikes: s.available_bikes,
        bike_stands: s.bike_stands,
        bonus: s.bonus,
        name: s.name,
        number: s.number,
        status: s.status,
        id: '#' + s.number,
        bgcolor: stationColor(s),
      }
      VelibMarker.setReserved(marker, false)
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
        VelibMarker.setReserved(marker, false)
      }
    }
  },
}
