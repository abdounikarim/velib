import { VelibOpenData } from './VelibOpenData.js'
import { VelibReservation } from './VelibReservation.js'

$(document).ready(() => {
  $('.button-collapse').sideNav()
  $('.carousel.carousel-slider').carousel({ indicators: true })
  VelibReservation.checkSession()
  VelibOpenData.getData()
  $('#retryData').on('click', () => {
    VelibOpenData.getData()
  })
})
