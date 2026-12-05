import { byId, escapeHtml, fadeIn, html, scrollToElement } from './dom.ts'
import { stationView } from './station-list.ts'
import { showNotice } from './notice.ts'
import { VelibReservation } from './VelibReservation.ts'
import { bonusLabel, statusLabel } from './station.ts'
import type { StationColor, StationMarker } from './types.ts'

export const VelibInfo = {
  canBook(marker: StationMarker) {
    let button
    if (marker.status == 'Ouverte' && marker.available_bikes > 0) {
      button =
        '<div id="blockReservation"><button class="button" id="btnreservation"><span>Réserver</span> <i aria-hidden="true" class="material-icons">check_circle</i></button></div>'
      byId('infos').append(html(button))
      this.reservation(marker)
    } else if (marker.status == 'Ouverte' && marker.available_bikes == 0) {
      button =
        '<div id="blockNoReservation"><button class="button" aria-disabled="true" id="btnnoreservation"><span>Aucun vélo disponible</span> <i aria-hidden="true" class="material-icons">directions_bike</i></button></div>'
      byId('infos').append(html(button))
      this.noReservation()
    } else {
      button =
        '<div id="blockClosed"><button class="button" aria-disabled="true" id="btnclosed"><span>Fermée</span> <i aria-hidden="true" class="material-icons">cancel</i></button></div>'
      byId('infos').append(html(button))
      this.closed()
    }
  },
  checkBonus(marker: Pick<StationMarker, 'bonus'>) {
    marker.bonus = bonusLabel(marker.bonus)
    return marker.bonus
  },
  checkStatus(marker: Pick<StationMarker, 'status'>) {
    marker.status = statusLabel(marker.status)
    return marker.status
  },
  closed() {
    byId('btnclosed').addEventListener('click', () => {
      showNotice('Cette station est fermée, pas de réservation possible')
    })
  },
  createBlock(marker: StationMarker, color: StationColor) {
    const bgcolor = { green: 'bg-station-green', blue: 'bg-station-blue', red: 'bg-station-red' }[
      color
    ]
    this.checkBonus(marker)
    this.checkStatus(marker)
    const infos = html(
      '<div id="infos" class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 ' +
        bgcolor +
        '">' +
        '<h3>Informations de station</h3>' +
        '<p>Nom de la station : <span class="infos_span">' +
        VelibInfo.escape(marker.name) +
        '</span></p>' +
        '<p>Adresse de la station : <span class="infos_span">' +
        VelibInfo.escape(marker.address) +
        '</span></p>' +
        '<p>Vélos disponibles : <span id="available_bike" class="infos_span">' +
        marker.available_bikes +
        '</span></p>' +
        '<p>Emplacements disponibles : <span class="infos_span">' +
        marker.available_bike_stands +
        '</span></p>' +
        '<p>Emplacements de vélos : <span class="infos_span">' +
        marker.bike_stands +
        '</span></p>' +
        '<p>Station bonus : <span class="infos_span">' +
        marker.bonus +
        '</span></p>' +
        '<p>Station : <span class="infos_span">' +
        marker.status +
        '</span></p>' +
        '</div>',
    )
    byId('map').after(infos)
    fadeIn(infos, 2000)
    this.canBook(marker)
    if (this.responsive() < 600) {
      const backToMap =
        '<br><div id="backToMap"><button class="button button-secondary" id="btnback"><span>Retour à la carte</span> <i aria-hidden="true" class="material-icons">map</i></button></div>'
      infos.append(...html('<div>' + backToMap + '</div>').childNodes)
      this.move()
    }
  },
  destroyBlock() {
    document.getElementById('infos')?.remove()
  },
  // Station names and addresses come from the API: never insert them as HTML.
  escape(text: string) {
    return escapeHtml(text)
  },
  move() {
    byId('btnback').addEventListener('click', () => scrollToElement(stationView()))
    scrollToElement(byId('infos'))
  },
  noReservation() {
    byId('btnnoreservation').addEventListener('click', () => {
      showNotice("Cette station n'a pas de vélo disponible, pas de réservation possible")
    })
  },
  reduceMap() {
    // The station panel goes next to the map, or the list, on large screens.
    for (const view of document.querySelectorAll('.station-view')) {
      view.classList.add('lg:col-span-8', 'xl:col-span-9')
    }
  },
  responsive() {
    return document.documentElement.clientWidth
  },
  reservation(marker: StationMarker) {
    const button = byId('btnreservation')
    // onclick, so that checkStation can replace this handler.
    button.onclick = () => {
      // Once the reservation block is open, the button does nothing more.
      if (button.getAttribute('aria-disabled') === 'true') return
      button.setAttribute('aria-disabled', 'true')
      VelibReservation.createBlock(marker)
    }
  },
  show(marker: StationMarker) {
    this.destroyBlock()
    this.reduceMap()
    this.createBlock(marker, marker.bgcolor)
  },
}
