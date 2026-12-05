import { VelibMap } from './VelibMap.ts'
import { VelibOpenData } from './VelibOpenData.ts'
import { VelibReservation } from './VelibReservation.ts'

$(document).ready(() => {
  $('.button-collapse').sideNav()
  $('.carousel.carousel-slider').carousel({ indicators: true })
  VelibReservation.checkSession()
  // The map and the stations load at the same time.
  VelibMap.initMap()
  VelibOpenData.getData()
  $('#retryData').on('click', () => {
    VelibOpenData.getData()
  })
})
