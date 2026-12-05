import { byId } from './dom.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibOpenData } from './VelibOpenData.ts'
import { VelibReservation } from './VelibReservation.ts'
import { initMenu } from './menu.ts'
import { initSlideshow } from './slideshow.ts'

function start() {
  initMenu()
  const slideshow = document.getElementById('index-banner')
  if (slideshow) initSlideshow(slideshow)
  VelibReservation.checkSession()
  // The map and the stations load at the same time.
  VelibMap.initMap()
  VelibOpenData.getData()
  byId('retryData').addEventListener('click', () => {
    VelibOpenData.getData()
  })
}

// Module scripts run once the page is parsed.
start()
