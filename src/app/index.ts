import { initLanguage, onLanguageChange } from './i18n/index.ts'
import { VelibInfo } from './VelibInfo.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibOpenData } from './VelibOpenData.ts'
import { VelibReservation } from './VelibReservation.ts'

export function start() {
  initLanguage()
  onLanguageChange(() => {
    // The open panel and messages follow the new language.
    const marker = VelibInfo.current
    if (marker && document.getElementById('infos')) {
      VelibInfo.show(marker)
      VelibReservation.checkStation(marker)
      VelibReservation.removeBike(marker)
    }
  })
  VelibReservation.checkSession()
  // The map and the stations load at the same time.
  VelibMap.initMap()
  VelibOpenData.getData()
}
