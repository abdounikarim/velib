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
      $('#btnreservation')
        .html(
          '<span class="span_btn">Réservation en cours</span> <i aria-hidden="true" class="material-icons">directions_bike</i>',
        )
        .addClass('disabled')
        // Replaces the handler that opens a reservation, without stacking.
        .off('click')
        .on('click', () => {
          showNotice('Vous avez déjà réservé un vélo dans cette station')
          $('#reservation').remove()
        })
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
        $('#isReservation').html(
          '1 réservation à la station : ' +
            VelibInfo.escape(reservation.station) +
            ' pendant ' +
            left.minutes +
            ' minutes et ' +
            left.seconds +
            ' secondes',
        )
      } else {
        clearInterval(VelibReservation.interval)
        $('#isReservation').html('Réservation expirée')
      }
    }, 1000)
  },
  createBlock(marker: StationMarker) {
    this.removeBlock()
    const block =
      '<div id="reservation" class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 green accent-3"><h4>Réservation</h4><p>Réserver un vélo à la station : <br>' +
      VelibInfo.escape(marker.name) +
      '</p></div>'
    $(block).insertAfter('#infos').hide().fadeIn(2000)
    if (VelibInfo.responsive() < 600) {
      this.move()
    }
    VelibCanvas.createCanvas(marker)
  },
  destroyBlock() {
    // Removes this block only, not one opened meanwhile for another station.
    const block = $('#reservation')
    block.fadeOut(800, () => {
      block.remove()
    })
  },
  move() {
    const elem = $('#reservation')
    $('html, body').animate(
      {
        scrollTop: elem.offset()?.top ?? 0,
      },
      1000,
    )
  },
  removeBike(marker: StationMarker) {
    // Computed from the station data, not from the number on screen, so
    // that showing the panel again never takes off another bike.
    if (state.isReserved(marker.name)) {
      $('#available_bike').text(bikesLeftAfterReservation(marker.available_bikes))
    }
  },
  removeBlock() {
    $('#reservation').remove()
  },
  validate(marker: StationMarker) {
    $('#valider').click(() => {
      if (!VelibCanvas.hasSignature()) {
        showNotice('Veuillez signer avant de valider la réservation')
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
