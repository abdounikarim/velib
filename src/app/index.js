$(document).ready(() => {
  $('.button-collapse').sideNav()
  $('.carousel.carousel-slider').carousel({ indicators: true })
  VelibReservation.checkSession()
  VelibOpenData.getData()
  $('#retryData').on('click', () => {
    VelibOpenData.getData()
  })
})
