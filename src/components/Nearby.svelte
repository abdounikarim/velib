<script lang="ts">
  import { locale } from '../app/i18n/index.ts'
  import { current, tr } from '../app/i18n/reactive.svelte.ts'
  import {
    currentPosition,
    formatDistance,
    nearestStation,
    type NearbyNeed,
  } from '../app/nearby.ts'
  import { showNotice } from '../app/notice.ts'
  import type { StationMarker } from '../app/types.ts'
  import { ui } from '../app/ui.svelte.ts'
  import { VelibMap } from '../app/VelibMap.ts'
  import Icon from './Icon.svelte'

  // Finds the nearest station that meets a need, then opens it on the map.
  let busy = $state(false)
  let found = $state<{ marker: StationMarker; meters: number } | null>(null)

  // The distance in the current language: 350 m, 1,2 km...
  const distance = $derived.by(() => {
    void current.language
    return found ? formatDistance(found.meters, locale()) : ''
  })

  async function find(need: NearbyNeed) {
    busy = true
    try {
      const from = await currentPosition()
      found = nearestStation(ui.markers, from, need)
      if (!found) {
        showNotice(tr('nearby.none'))
        return
      }
      ui.view = 'map'
      ui.select(found.marker)
      VelibMap.provider.reveal(found.marker.pin)
    } catch (error) {
      // Code 1: users, or their browser, refused to share the position.
      const denied = (error as GeolocationPositionError).code === 1
      showNotice(tr(denied ? 'nearby.denied' : 'nearby.unavailable'))
    } finally {
      busy = false
    }
  }
</script>

<div class="col-span-12 mb-2 flex flex-wrap items-center gap-2 px-3">
  <button
    id="nearestBike"
    class="button button-secondary"
    type="button"
    disabled={busy || ui.markers.length === 0}
    onclick={() => find('bike')}
  >
    <Icon name="my_location" />
    <span>{tr('nearby.bike')}</span>
  </button>
  <button
    id="nearestDock"
    class="button button-secondary"
    type="button"
    disabled={busy || ui.markers.length === 0}
    onclick={() => find('dock')}
  >
    <Icon name="local_parking" />
    <span>{tr('nearby.dock')}</span>
  </button>
  <p id="nearbyResult" aria-live="polite">
    {#if found}
      {tr('nearby.found', { station: found.marker.name, distance })}
    {/if}
  </p>
</div>
