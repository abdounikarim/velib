// The last 24 hours of a Lyon station, through the site's relay (api/history.js).

export interface HistoryPoint {
  /** The start of the hour, ISO 8601. */
  time: string
  bikes: number
  docks: number
}

/** The station's bikes and docks, one point an hour. Rejects when unavailable. */
export async function stationHistory(station: number): Promise<HistoryPoint[]> {
  const response = await fetch(`/api/history?station=${station}`)
  if (!response.ok) throw new Error(`History request failed: HTTP ${response.status}`)
  const { points } = (await response.json()) as { points: HistoryPoint[] }
  return points
}
