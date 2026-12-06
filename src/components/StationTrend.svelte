<script lang="ts">
  import { stationHistory, type HistoryPoint } from '../app/history.ts'
  import { locale } from '../app/i18n/index.ts'
  import { current, tr } from '../app/i18n/reactive.svelte.ts'

  // Bikes at the station over the last 24 hours, one bar an hour (Lyon only:
  // the Métropole publishes the history). A table gives the same values to
  // screen readers; each bar names its hour and count on hover.
  let { station }: { station: number } = $props()

  let points = $state<HistoryPoint[] | null>(null)
  let failed = $state(false)

  $effect(() => {
    let stale = false
    points = null
    failed = false
    stationHistory(station)
      .then((loaded) => {
        if (!stale) points = loaded
      })
      .catch((error: unknown) => {
        console.error(error)
        if (!stale) failed = true
      })
    return () => {
      stale = true
    }
  })

  const WIDTH = 240
  const HEIGHT = 60
  const GAP = 2
  const max = $derived(Math.max(1, ...(points ?? []).map((p) => p.bikes)))
  const bar = $derived(points && points.length > 0 ? WIDTH / points.length : 0)

  function hour(time: string): string {
    void current.language
    return new Date(time).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
  }
</script>

{#if points && points.length > 1}
  <figure class="station-trend">
    <figcaption>{tr('trend.title', { max })}</figcaption>
    <svg viewBox="0 0 {WIDTH} {HEIGHT}" width={WIDTH} height={HEIGHT} aria-hidden="true">
      <line class="station-trend-axis" x1="0" x2={WIDTH} y1={HEIGHT - 0.5} y2={HEIGHT - 0.5} />
      {#each points as point, index (point.time)}
        {@const height = Math.max(point.bikes > 0 ? 2 : 0, (point.bikes / max) * (HEIGHT - 2))}
        <g class="station-trend-bar">
          <title>{tr('trend.point', { time: hour(point.time), count: point.bikes })}</title>
          <!-- A target taller than the bar, for the hover. -->
          <rect x={index * bar} y="0" width={bar} height={HEIGHT} fill="transparent" />
          <path
            d="M{index * bar + GAP / 2},{HEIGHT - 1} v{-(height - 2)} q0,-2 2,-2 h{Math.max(
              0,
              bar - GAP - 4,
            )} q2,0 2,2 v{height - 2} z"
          />
        </g>
      {/each}
    </svg>
    <p class="station-trend-scale" aria-hidden="true">
      <span>{hour(points[0].time)}</span><span>{hour(points[points.length - 1].time)}</span>
    </p>
    <table class="sr-only">
      <caption>{tr('trend.title', { max })}</caption>
      <thead>
        <tr><th scope="col">{tr('trend.hour')}</th><th scope="col">{tr('trend.bikes')}</th></tr>
      </thead>
      <tbody>
        {#each points as point (point.time)}
          <tr><td>{hour(point.time)}</td><td>{point.bikes}</td></tr>
        {/each}
      </tbody>
    </table>
  </figure>
{:else if failed}
  <p class="station-trend-unavailable">{tr('trend.unavailable')}</p>
{/if}
