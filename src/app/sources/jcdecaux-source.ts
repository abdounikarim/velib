import type { Station } from '../types.ts'
import type { StationSource } from './station-source.ts'

const API_URL = 'https://api.jcdecaux.com/vls/v1/stations'

/** Lyon stations from the JCDecaux API, which needs an API key. */
export class JcDecauxSource implements StationSource {
  private readonly apiKey: string
  private readonly contract: string

  constructor(apiKey: string, contract = 'Lyon') {
    this.apiKey = apiKey
    this.contract = contract
  }

  url(): string {
    const params = new URLSearchParams({ contract: this.contract, apiKey: this.apiKey })
    return `${API_URL}?${params}`
  }

  async fetchStations(): Promise<Station[]> {
    const response = await fetch(this.url())
    if (!response.ok) {
      throw new Error(`Station request failed: HTTP ${response.status}`)
    }
    return (await response.json()) as Station[]
  }
}
