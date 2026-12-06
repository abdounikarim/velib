<script lang="ts">
  import { city } from '../app/city.ts'
  import { searchAddress, type Place } from '../app/geocode.ts'
  import { language, locale } from '../app/i18n/index.ts'
  import { current, tr } from '../app/i18n/reactive.svelte.ts'
  import { formatDistance, nearestStation, type NearbyNeed } from '../app/nearby.ts'
  import type { StationMarker } from '../app/types.ts'
  import { ui } from '../app/ui.svelte.ts'
  import { VelibMap } from '../app/VelibMap.ts'
  import Icon from './Icon.svelte'

  // Search an address, then open the station nearest to it with a bike (to
  // leave from there) or with a free dock (to go there: "Je vais à...").
  let query = $state('')
  let need = $state<NearbyNeed>('bike')
  let busy = $state(false)
  let places = $state<Place[] | null>(null)
  let failed = $state(false)
  let found = $state<{
    place: Place
    marker: StationMarker
    meters: number
    need: NearbyNeed
  } | null>(null)

  const distance = $derived.by(() => {
    void current.language
    return found ? formatDistance(found.meters, locale()) : ''
  })

  async function search(event: SubmitEvent) {
    event.preventDefault()
    if (query.trim().length < 3) return
    busy = true
    failed = false
    found = null
    try {
      places = await searchAddress(query.trim(), language())
    } catch (error) {
      console.error(error)
      places = null
      failed = true
    } finally {
      busy = false
    }
  }

  function choose(place: Place) {
    const nearest = nearestStation(ui.markers, place, need)
    places = null
    if (!nearest) return
    found = { place, need, ...nearest }
    ui.view = 'map'
    ui.select(nearest.marker)
    VelibMap.provider.reveal(nearest.marker.pin)
  }
</script>

<form class="col-span-12 mb-2 px-3" role="search" onsubmit={search}>
  <label for="addressSearch">{tr('search.label', { city: city.name })}</label>
  <div class="flex flex-wrap gap-2">
    <input
      id="addressSearch"
      class="station-search grow"
      type="search"
      autocomplete="street-address"
      minlength="3"
      bind:value={query}
    />
    <button class="button button-secondary" type="submit" disabled={busy}>
      <Icon name="search" />
      <span>{tr('search.submit')}</span>
    </button>
  </div>
  <fieldset class="search-need">
    <legend>{tr('search.need')}</legend>
    <label>
      <input type="radio" name="need" value="bike" bind:group={need} />
      {tr('search.needBike')}
    </label>
    <label>
      <input type="radio" name="need" value="dock" bind:group={need} />
      {tr('search.needDock')}
    </label>
  </fieldset>
  <div aria-live="polite">
    {#if failed}
      <p>{tr('search.error')}</p>
    {:else if places && places.length === 0}
      <p>{tr('search.none', { city: city.name })}</p>
    {:else if places}
      <p>{tr('search.results', { count: places.length })}</p>
      <ul id="addressResults" class="station-items">
        {#each places as place (place.label)}
          <li>
            <button type="button" class="station-item" onclick={() => choose(place)}>
              {place.label}
            </button>
          </li>
        {/each}
      </ul>
    {:else if found}
      <p id="addressNearest">
        {tr(found.need === 'bike' ? 'search.nearest' : 'search.nearestDock', {
          station: found.marker.name,
          distance,
        })}
      </p>
    {/if}
  </div>
</form>
