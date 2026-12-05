import { byId } from './dom.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { VelibOpenData } from './VelibOpenData.ts'
import { VelibReservation } from './VelibReservation.ts'
import { initMenu } from './menu.ts'
import { initSlideshow } from './slideshow.ts'
import { StationList } from './station-list.ts'

function start() {
  initMenu()
  StationList.init(VelibMarker.select)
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
