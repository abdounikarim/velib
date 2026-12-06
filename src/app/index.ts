import { initLanguage } from './i18n/index.ts'
import { VelibMap } from './VelibMap.ts'
import { VelibOpenData } from './VelibOpenData.ts'

export function start() {
  initLanguage()
  // The map and the stations load at the same time.
  VelibMap.initMap()
  VelibOpenData.getData()
}
