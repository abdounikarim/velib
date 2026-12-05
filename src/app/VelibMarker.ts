import { VelibInfo } from './VelibInfo.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibReservation } from './VelibReservation.ts'
import { state } from './state.ts'
import { stationColor } from './station.ts'
import type { Station, StationMarker } from './types.ts'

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
  /** Shows the station panel of a marker, from the map or the list. */
  select(marker: StationMarker) {
    VelibInfo.show(marker)
    VelibReservation.destroyBlock()
    VelibReservation.checkStation(marker)
    VelibReservation.removeBike(marker)
  },
  click(marker: StationMarker) {
    marker.pin.onClick(() => VelibMarker.select(marker))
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
  /** Shows fresh station data on the existing markers. */
  update(stations: Station[]) {
    const byNumber = new Map(stations.map((s) => [s.number, s]))
    for (const marker of VelibMarker.locations) {
      const s = byNumber.get(marker.number)
      if (!s) continue
      marker.address = s.address
      marker.available_bike_stands = s.available_bike_stands
      marker.available_bikes = s.available_bikes
      marker.bike_stands = s.bike_stands
      marker.bonus = s.bonus
      marker.status = s.status
      marker.bgcolor = stationColor(s)
      VelibMarker.setReserved(marker, state.isReserved(marker.name))
    }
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
