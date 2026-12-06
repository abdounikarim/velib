<script lang="ts">
  import { fade } from 'svelte/transition'
  import { scrollToElement } from '../app/dom.ts'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { duration, isNarrowScreen } from '../app/motion.ts'
  import { showNotice } from '../app/notice.ts'
  import { bikesLeftAfterReservation } from '../app/station.ts'
  import { stationView } from '../app/station-list.ts'
  import type { StationMarker } from '../app/types.ts'
  import { ui } from '../app/ui.svelte.ts'

  let { marker }: { marker: StationMarker } = $props()

  const background = $derived(
    { green: 'bg-station-green', blue: 'bg-station-blue', red: 'bg-station-red' }[marker.bgcolor],
  )
  const reserved = $derived(ui.isReserved(marker.name))
  // Computed from the station data, so that showing the panel again never
  // takes off another bike.
  const bikes = $derived(
    reserved ? bikesLeftAfterReservation(marker.available_bikes) : marker.available_bikes,
  )
  const narrow = isNarrowScreen()

  function book() {
    if (reserved) {
      showNotice(tr('notice.alreadyBooked'))
      ui.booking = false
    } else {
      ui.booking = true
    }
  }

  // On small screens, the panel is below the map: bring it into view.
  function scrollIntoViewOnNarrowScreen(element: HTMLElement) {
    if (narrow) scrollToElement(element)
  }
</script>

{#snippet row(label: string, value: string | number, id?: string)}
  <p>{label} <span {id} class="infos_span">{value}</span></p>
{/snippet}

<div
  id="infos"
  class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 {background}"
  in:fade={{ duration: duration(2000) }}
  {@attach scrollIntoViewOnNarrowScreen}
>
  <h3>{tr('panel.title')}</h3>
  {@render row(tr('panel.name'), marker.name)}
  {@render row(tr('panel.address'), marker.address)}
  {@render row(tr('panel.bikes'), bikes, 'available_bike')}
  {@render row(tr('panel.stands'), marker.available_bike_stands)}
  {@render row(tr('panel.capacity'), marker.bike_stands)}
  {@render row(tr('panel.bonus'), tr(marker.bonus ? 'panel.yes' : 'panel.no'))}
  {@render row(tr('panel.status'), tr(marker.status === 'OPEN' ? 'panel.open' : 'panel.closed'))}

  {#if marker.status === 'OPEN' && (reserved || marker.available_bikes > 0)}
    <div id="blockReservation">
      <button
        class="button"
        id="btnreservation"
        type="button"
        aria-disabled={reserved || ui.booking ? 'true' : undefined}
        onclick={book}
      >
        {#if reserved}
          <span>{tr('button.reserved')}</span>
          <i aria-hidden="true" class="material-icons">directions_bike</i>
        {:else}
          <span>{tr('button.book')}</span>
          <i aria-hidden="true" class="material-icons">check_circle</i>
        {/if}
      </button>
    </div>
  {:else if marker.status === 'OPEN'}
    <div id="blockNoReservation">
      <button
        class="button"
        id="btnnoreservation"
        type="button"
        aria-disabled="true"
        onclick={() => showNotice(tr('notice.noBike'))}
      >
        <span>{tr('button.noBike')}</span>
        <i aria-hidden="true" class="material-icons">directions_bike</i>
      </button>
    </div>
  {:else}
    <div id="blockClosed">
      <button
        class="button"
        id="btnclosed"
        type="button"
        aria-disabled="true"
        onclick={() => showNotice(tr('notice.closed'))}
      >
        <span>{tr('button.closed')}</span>
        <i aria-hidden="true" class="material-icons">cancel</i>
      </button>
    </div>
  {/if}

  {#if narrow}
    <br />
    <div id="backToMap">
      <button
        class="button button-secondary"
        id="btnback"
        type="button"
        onclick={() => scrollToElement(stationView())}
      >
        <span>{tr('button.back')}</span>
        <i aria-hidden="true" class="material-icons">map</i>
      </button>
    </div>
  {/if}
</div>
