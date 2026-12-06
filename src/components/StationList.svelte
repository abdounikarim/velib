<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { availabilityLabel, filterStations } from '../app/station-list.ts'
  import { ui } from '../app/ui.svelte.ts'
  import { VelibMarker } from '../app/VelibMarker.ts'

  // New rows after each refresh or language change, so that every label follows.
  const shown = $derived(
    filterStations(ui.visibleMarkers, ui.query).map((marker) => ({
      marker,
      label: availabilityLabel(marker, tr),
    })),
  )
</script>

<section
  id="stationList"
  class={['station-view col-span-12 px-3', ui.selectedId && 'lg:col-span-8 xl:col-span-9']}
  aria-labelledby="stationListTitle"
  hidden={ui.view !== 'list'}
>
  <h3 id="stationListTitle">{tr('list.title')}</h3>
  <label for="stationSearch">{tr('list.search')}</label>
  <input
    id="stationSearch"
    type="search"
    class="station-search"
    autocomplete="off"
    bind:value={ui.query}
  />
  <p id="stationCount" aria-live="polite">
    {shown.length === 0 ? tr('list.none') : tr('list.count', { count: shown.length })}
  </p>
  <ul id="stations" class="station-items">
    {#each shown as { marker, label } (marker.id)}
      <li>
        <button
          type="button"
          class="station-item station-{marker.bgcolor}"
          onclick={() => VelibMarker.select(marker)}
        >
          <strong>{marker.name}</strong>
          <span>{marker.address} · {label}</span>
        </button>
      </li>
    {/each}
  </ul>
</section>
