import { VelibInfo } from './VelibInfo.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibReservation } from './VelibReservation.ts'
import { state } from './state.ts'
import { stationColor } from './station.ts'
import type { StationMarker } from './types.ts'

export const VelibMarker = {
  locations: [] as StationMarker[],
  /** Shows the marker as reserved (bigger, other color, bouncing) or not. */
  setReserved(marker: StationMarker, reserved: boolean) {
    marker.pin.setState(reserved ? 'reserved' : marker.bgcolor)
  },
  check(marker: StationMarker) {
    if (state.isReserved(marker.name)) {
      VelibMarker.setReserved(marker, true)
    }
  },
  click(marker: StationMarker) {
    marker.pin.onClick(() => {
      VelibInfo.show(marker)
      VelibReservation.destroyBlock()
      VelibReservation.checkStation(marker)
      VelibReservation.removeBike(marker)
    })
  },
  initMarkers() {
    state.stations.forEach((s) => {
      const marker: StationMarker = {
        pin: VelibMap.provider.addMarker(s.position, s.name),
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
    VelibMap.provider.cluster(VelibMarker.locations.map((marker) => marker.pin))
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
