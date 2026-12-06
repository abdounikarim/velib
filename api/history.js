// Vercel Function: the last 24 hours of a Vélo'v station, one point an hour,
// from the Métropole de Lyon's availability history (Licence Ouverte 2.0).
// Only Lyon publishes such a history. Cached ten minutes by Vercel.

const HISTORY =
  'https://download.data.grandlyon.com/ws/timeseries/jcd_jcdecaux.historiquevelov/all.json'

const HOUR = 3_600_000

/**
 * One point per hour over the 24 hours before `now`: the last record of each
 * hour, oldest first.
 * @param {Array<{ horodate: string, main_stands?: { availabilities?: { bikes?: number, stands?: number } } }>} records
 * @param {number} now
 */
export function hourly(records, now) {
  const start = now - 24 * HOUR
  /** @type {Map<number, { time: string, bikes: number, docks: number }>} */
  const byHour = new Map()
  for (const record of records) {
    const time = Date.parse(record.horodate.replace(' ', 'T'))
    const available = record.main_stands?.availabilities
    if (Number.isNaN(time) || time < start || time > now || !available) continue
    const hour = Math.floor(time / HOUR) * HOUR
    byHour.set(hour, {
      time: new Date(hour).toISOString(),
      bikes: available.bikes ?? 0,
      docks: available.stands ?? 0,
    })
  }
  return [...byHour.entries()].sort(([a], [b]) => a - b).map(([, point]) => point)
}

/** @param {Request} request */
export async function GET(request) {
  const url = new URL(request.url)
  const station = url.searchParams.get('station') ?? ''
  if (!/^\d{1,6}$/.test(station)) {
    return Response.json({ error: 'Give a station number' }, { status: 400 })
  }
  const now = Date.now()
  // From the day before yesterday's UTC date: Lyon's local day starts earlier.
  const since = new Date(now - 26 * HOUR).toISOString().slice(0, 10)
  const params = new URLSearchParams({
    horodate__gte: since,
    number__eq: station,
    maxfeatures: '1000',
  })
  try {
    const answer = await fetch(`${HISTORY}?${params}`)
    if (!answer.ok) throw new Error(`HTTP ${answer.status}`)
    const { values = [] } = await answer.json()
    return Response.json(
      { station: Number(station), points: hourly(values, now) },
      {
        headers: {
          'Cache-Control': 'public, max-age=0, must-revalidate',
          'CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
        },
      },
    )
  } catch (error) {
    console.error('Vélo’v history:', error)
    return Response.json(
      { error: 'The history is unavailable' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
