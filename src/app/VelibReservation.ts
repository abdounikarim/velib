import { VelibCanvas } from './VelibCanvas.ts'
import { VelibInfo } from './VelibInfo.ts'
import { VelibMarker } from './VelibMarker.ts'
import type { StationMarker } from './types.ts'

export const VelibReservation = {
  checkSession() {
    if (sessionStorage.getItem('date')) {
      this.countDown()
    }
  },
  checkStation(marker: StationMarker) {
    if (sessionStorage.getItem('station') == marker.name) {
      $('#btnreservation')
        .html(
          '<span class="span_btn">Réservation en cours</span> <i class="material-icons">directions_bike</i>',
        )
        .addClass('disabled')
        // Replaces the handler that opens a reservation, without stacking.
        .off('click')
        .on('click', () => {
          alert('Vous avez déjà réservé un vélo dans cette station')
          $('#reservation').remove()
        })
    }
  },
  interval: undefined as number | undefined,
  countDown() {
    // Only one countdown at a time, even after a new reservation.
    clearInterval(VelibReservation.interval)
    VelibReservation.interval = window.setInterval(() => {
      const dateExp = Number(sessionStorage.getItem('date')) + 1000 * 60 * 20
      const dateNow = new Date().getTime()
      const expiration = dateExp - dateNow
      const min = Math.floor((expiration % (1000 * 60 * 60)) / (1000 * 60))
      const sec = Math.floor((expiration % (1000 * 60)) / 1000)
      if (min >= 0 && sec >= 0) {
        $('#isReservation').html(
          '1 réservation à la station : ' +
            VelibInfo.escape(sessionStorage.getItem('station') ?? '') +
            ' pendant ' +
            min +
            ' minutes et ' +
            sec +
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
      '<div id="reservation" class="grid-example col s12 m6 l4 xl3 green accent-3"><h4>Réservation</h4><p>Réserver un vélo à la station : <br>' +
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
    if (sessionStorage.getItem('station') == marker.name) {
      const left = Math.max(marker.available_bikes - 1, 0)
      $('#available_bike').text(left)
      sessionStorage.setItem('bikes', String(left))
    }
  },
  removeBlock() {
    $('#reservation').remove()
  },
  sessionSave(date: number, marker: StationMarker) {
    sessionStorage.setItem('date', String(date))
    sessionStorage.setItem('station', marker.name)
    sessionStorage.setItem('bikes', String(marker.available_bikes))
  },
  validate(marker: StationMarker) {
    $('#valider').click(() => {
      if (!VelibCanvas.hasSignature()) {
        alert('Veuillez signer avant de valider la réservation')
        return
      }
      VelibMarker.stop()
      const dateNow = new Date().getTime()
      VelibReservation.sessionSave(dateNow, marker)
      VelibReservation.checkStation(marker)
      VelibReservation.countDown()
      VelibReservation.removeBike(marker)
      VelibMarker.check(marker)
      VelibReservation.destroyBlock()
    })
  },
}
