import { byId } from './dom.ts'
import { initLanguage, onLanguageChange } from './i18n/index.ts'
import { VelibInfo } from './VelibInfo.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibMarker } from './VelibMarker.ts'
import { VelibOpenData } from './VelibOpenData.ts'
import { VelibReservation } from './VelibReservation.ts'
import { initMenu } from './menu.ts'
import { initSlideshow } from './slideshow.ts'
import { StationList } from './station-list.ts'

function start() {
  initLanguage(document.querySelector<HTMLSelectElement>('#language'))
  onLanguageChange(() => {
    StationList.render()
    // The open panel and messages follow the new language.
    const marker = VelibInfo.current
    if (marker && document.getElementById('infos')) {
      VelibInfo.show(marker)
      VelibReservation.checkStation(marker)
      VelibReservation.removeBike(marker)
    }
    if (!byId('dataStale').hidden) VelibOpenData.showStale()
  })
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
