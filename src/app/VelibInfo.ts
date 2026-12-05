import { byId, escapeHtml, fadeIn, html, scrollToElement } from './dom.ts'
import { stationView } from './station-list.ts'
import { t } from './i18n/index.ts'
import { showNotice } from './notice.ts'
import { VelibReservation } from './VelibReservation.ts'
import { bonusLabel, statusLabel } from './station.ts'
import type { StationColor, StationMarker } from './types.ts'

export const VelibInfo = {
  canBook(marker: StationMarker) {
    const icon = (name: string) => ` <i aria-hidden="true" class="material-icons">${name}</i>`
    let button
    if (marker.status === 'OPEN' && marker.available_bikes > 0) {
      button = `<div id="blockReservation"><button class="button" id="btnreservation"><span>${t('button.book')}</span>${icon('check_circle')}</button></div>`
      byId('infos').append(html(button))
      this.reservation(marker)
    } else if (marker.status === 'OPEN') {
      button = `<div id="blockNoReservation"><button class="button" aria-disabled="true" id="btnnoreservation"><span>${t('button.noBike')}</span>${icon('directions_bike')}</button></div>`
      byId('infos').append(html(button))
      this.noReservation()
    } else {
      button = `<div id="blockClosed"><button class="button" aria-disabled="true" id="btnclosed"><span>${t('button.closed')}</span>${icon('cancel')}</button></div>`
      byId('infos').append(html(button))
      this.closed()
    }
  },
  closed() {
    byId('btnclosed').addEventListener('click', () => {
      showNotice(t('notice.closed'))
    })
  },
  createBlock(marker: StationMarker, color: StationColor) {
    const bgcolor = { green: 'bg-station-green', blue: 'bg-station-blue', red: 'bg-station-red' }[
      color
    ]
    const row = (label: string, value: string | number, id = '') =>
      `<p>${label} <span${id ? ` id="${id}"` : ''} class="infos_span">${value}</span></p>`
    const infos = html(
      `<div id="infos" class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 ${bgcolor}">` +
        `<h3>${t('panel.title')}</h3>` +
        row(t('panel.name'), VelibInfo.escape(marker.name)) +
        row(t('panel.address'), VelibInfo.escape(marker.address)) +
        row(t('panel.bikes'), marker.available_bikes, 'available_bike') +
        row(t('panel.stands'), marker.available_bike_stands) +
        row(t('panel.capacity'), marker.bike_stands) +
        row(t('panel.bonus'), bonusLabel(marker.bonus)) +
        row(t('panel.status'), statusLabel(marker.status)) +
        '</div>',
    )
    byId('map').after(infos)
    fadeIn(infos, 2000)
    this.canBook(marker)
    if (this.responsive() < 600) {
      const backToMap = `<br><div id="backToMap"><button class="button button-secondary" id="btnback"><span>${t('button.back')}</span> <i aria-hidden="true" class="material-icons">map</i></button></div>`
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
      showNotice(t('notice.noBike'))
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
  /** The station whose panel is open, if any. */
  current: null as StationMarker | null,
  show(marker: StationMarker) {
    this.current = marker
    this.destroyBlock()
    this.reduceMap()
    this.createBlock(marker, marker.bgcolor)
  },
}
