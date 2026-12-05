import { byId, fadeIn, fadeOut, html, scrollToElement } from './dom.ts'
import { t } from './i18n/index.ts'
import { showNotice } from './notice.ts'
import { VelibCanvas } from './VelibCanvas.ts'
import { VelibInfo } from './VelibInfo.ts'
import { VelibMarker } from './VelibMarker.ts'
import { state } from './state.ts'
import { bikesLeftAfterReservation, remainingTime } from './station.ts'
import type { StationMarker } from './types.ts'

export const VelibReservation = {
  checkSession() {
    if (state.reservation()) {
      this.countDown()
    }
  },
  checkStation(marker: StationMarker) {
    if (state.isReserved(marker.name)) {
      const button = document.getElementById('btnreservation')
      if (!button) return
      button.innerHTML = `<span>${t('button.reserved')}</span> <i aria-hidden="true" class="material-icons">directions_bike</i>`
      button.setAttribute('aria-disabled', 'true')
      // Replaces the handler that opens a reservation, without stacking.
      button.onclick = () => {
        showNotice(t('notice.alreadyBooked'))
        document.getElementById('reservation')?.remove()
      }
    }
  },
  interval: undefined as number | undefined,
  countDown() {
    // Only one countdown at a time, even after a new reservation.
    clearInterval(VelibReservation.interval)
    VelibReservation.interval = window.setInterval(() => {
      const reservation = state.reservation()
      const left = reservation && remainingTime(reservation.startedAt, Date.now())
      if (reservation && left) {
        // The countdown sets its own text: a language change must not reset it.
        delete byId('isReservation').dataset.i18n
        byId('isReservation').textContent = t('reservation.running', {
          station: reservation.station,
          minutes: left.minutes,
          seconds: left.seconds,
        })
      } else {
        clearInterval(VelibReservation.interval)
        byId('isReservation').dataset.i18n = 'reservation.expired'
        byId('isReservation').textContent = t('reservation.expired')
      }
    }, 1000)
  },
  createBlock(marker: StationMarker) {
    this.removeBlock()
    const block =
      '<div id="reservation" class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 bg-station-green">' +
      `<h4>${t('reservation.title')}</h4><p>${t('reservation.at')} <br>` +
      VelibInfo.escape(marker.name) +
      '</p></div>'
    const element = html(block)
    byId('infos').after(element)
    fadeIn(element, 2000)
    if (VelibInfo.responsive() < 600) {
      this.move()
    }
    VelibCanvas.createCanvas(marker)
  },
  destroyBlock() {
    // Removes this block only, not one opened meanwhile for another station.
    const block = document.getElementById('reservation')
    if (!block) return
    fadeOut(block, 800, () => block.remove())
  },
  move() {
    scrollToElement(byId('reservation'))
  },
  removeBike(marker: StationMarker) {
    // Computed from the station data, not from the number on screen, so
    // that showing the panel again never takes off another bike.
    if (state.isReserved(marker.name)) {
      const bikes = document.getElementById('available_bike')
      if (bikes) bikes.textContent = String(bikesLeftAfterReservation(marker.available_bikes))
    }
  },
  removeBlock() {
    document.getElementById('reservation')?.remove()
  },
  validate(marker: StationMarker) {
    byId('valider').addEventListener('click', () => {
      if (!VelibCanvas.hasSignature()) {
        showNotice(t('notice.sign'))
        return
      }
      VelibMarker.stop()
      state.reserve(marker.name, Date.now(), bikesLeftAfterReservation(marker.available_bikes))
      VelibReservation.checkStation(marker)
      VelibReservation.countDown()
      VelibReservation.removeBike(marker)
      VelibMarker.check(marker)
      VelibReservation.destroyBlock()
    })
  },
}
