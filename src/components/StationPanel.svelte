<script lang="ts">
  import Icon from './Icon.svelte'
  import { fade } from 'svelte/transition'
  import { scrollToElement } from '../app/dom.ts'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { duration, isNarrowScreen } from '../app/motion.ts'
  import { showNotice } from '../app/notice.ts'
  import { bikesLeftAfterReservation } from '../app/station.ts'
  import { stationView } from '../app/station-list.ts'
  import type { StationMarker } from '../app/types.ts'
  import { ui } from '../app/ui.svelte.ts'
  import { favorites } from '../app/favorites.svelte.ts'
  import { shareStation, stationUrl } from '../app/station-link.ts'
  import { isDefaultCity } from '../app/city.ts'
  import StationTrend from './StationTrend.svelte'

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

  async function share() {
    const result = await shareStation(marker.id, marker.name)
    if (result === 'copied') showNotice(tr('share.copied'))
    else if (result === 'failed') showNotice(tr('share.failed', { url: stationUrl(marker.id) }))
  }

  // On phones, the panel is a sheet over the map: closing it shows the map.
  function backToMap() {
    ui.close()
    scrollToElement(stationView())
  }
</script>

{#snippet row(label: string, value: string | number, id?: string)}
  <p>{label} <span {id} class="infos_span">{value}</span></p>
{/snippet}

<div
  id="infos"
  class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 {background}"
  in:fade={{ duration: duration(2000) }}
>
  <div class="flex items-start justify-between gap-2">
    <h3>{tr('panel.title')}</h3>
    <div class="flex">
      <button
        id="shareStation"
        class="favorite-toggle"
        type="button"
        aria-label={tr('share.button')}
        onclick={share}
      >
        <Icon name="share" />
      </button>
      <button
        id="favorite"
        class="favorite-toggle"
        type="button"
        aria-pressed={favorites.has(marker.id) ? 'true' : 'false'}
        aria-label={tr('favorites.toggle')}
        onclick={() => favorites.toggle(marker.id)}
      >
        <Icon name={favorites.has(marker.id) ? 'star' : 'star_border'} />
      </button>
    </div>
  </div>
  {@render row(tr('panel.name'), marker.name)}
  {@render row(tr('panel.address'), marker.address)}
  {@render row(tr('panel.bikes'), bikes, 'available_bike')}
  {#if marker.electric_bikes !== null && marker.available_bikes > 0}
    {@render row(tr('panel.electric'), marker.electric_bikes, 'electric_bikes')}
    {@render row(
      tr('panel.mechanical'),
      Math.max(0, marker.available_bikes - marker.electric_bikes),
      'mechanical_bikes',
    )}
  {/if}
  {@render row(tr('panel.stands'), marker.available_bike_stands)}
  {@render row(tr('panel.capacity'), marker.bike_stands)}
  {@render row(tr('panel.bonus'), tr(marker.bonus ? 'panel.yes' : 'panel.no'))}
  {@render row(tr('panel.status'), tr(marker.status === 'OPEN' ? 'panel.open' : 'panel.closed'))}
  {#if isDefaultCity()}
    <StationTrend station={marker.number} />
  {/if}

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
          <Icon name="directions_bike" />
        {:else}
          <span>{tr('button.book')}</span>
          <Icon name="check_circle" />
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
        <Icon name="directions_bike" />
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
        <Icon name="cancel" />
      </button>
    </div>
  {/if}

  {#if narrow}
    <br />
    <div id="backToMap">
      <button class="button button-secondary" id="btnback" type="button" onclick={backToMap}>
        <span>{tr('button.back')}</span>
        <Icon name="map" />
      </button>
    </div>
  {/if}
</div>
