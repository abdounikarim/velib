<script lang="ts">
  import { onMount } from 'svelte'
  import { ui } from '../app/ui.svelte.ts'
  import { VelibMap } from '../app/VelibMap.ts'

  // narrow: a station panel is open next to the map on large screens.
  let { narrow }: { narrow: boolean } = $props()
  let element: HTMLDivElement

  onMount(() => {
    VelibMap.initMap(element)
  })

  // Whether the map shows filtered markers, to show them all again after.
  let shownFiltered = false

  // The filters hide the stations that do not pass them.
  $effect(() => {
    const filtered = ui.filters.bikes || ui.filters.docks || ui.filters.favorites
    const pins = ui.visibleMarkers.map((marker) => marker.pin)
    if (filtered || shownFiltered) VelibMap.provider.showOnly(pins)
    shownFiltered = filtered
  })
</script>

<div
  id="map"
  class={['station-view col-span-12', narrow && 'lg:col-span-8 xl:col-span-9']}
  hidden={ui.view !== 'map'}
  bind:this={element}
></div>
