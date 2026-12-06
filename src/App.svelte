<script lang="ts">
  // The map page.
  import { onMount } from 'svelte'
  import { current, tr } from './app/i18n/reactive.svelte.ts'
  import { ui } from './app/ui.svelte.ts'
  import { city } from './app/city.ts'
  import { VelibOpenData } from './app/VelibOpenData.ts'
  import {
    clearStationFromAddress,
    openStationFromHash,
    showStationInAddress,
  } from './app/station-link.ts'
  import MapView from './components/MapView.svelte'
  import AddressSearch from './components/AddressSearch.svelte'
  import DataStatus from './components/DataStatus.svelte'
  import CitySelect from './components/CitySelect.svelte'
  import Filters from './components/Filters.svelte'
  import Help from './components/Help.svelte'
  import Nav from './components/Nav.svelte'
  import Nearby from './components/Nearby.svelte'
  import ReservationBlock from './components/ReservationBlock.svelte'
  import ReservationStatus from './components/ReservationStatus.svelte'
  import StationPanel from './components/StationPanel.svelte'
  import Notice from './components/Notice.svelte'
  import StationList from './components/StationList.svelte'
  import ViewSwitch from './components/ViewSwitch.svelte'

  // The page's language and title follow the language menu.
  $effect(() => {
    document.documentElement.lang = current.language
    document.title = tr('page.title')
  })

  // The stations load while the map shows.
  onMount(() => {
    VelibOpenData.getData()
    // A station link followed while the page is open.
    const onHashChange = () => openStationFromHash()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  })

  // The address bar links to the open station.
  // A link opens its station once the data is in: until then, it stays.
  let hadStation = false
  $effect(() => {
    if (ui.selectedId !== null) showStationInAddress(ui.selectedId)
    else if (hadStation) clearStationFromAddress()
    hadStation = ui.selectedId !== null
  })

  // The open station, as a copy that follows each refresh.
  const selected = $derived(ui.selected)
</script>

<a href="#main" class="skip-link">{tr('nav.skip')}</a>
<Nav />

<main id="main" tabindex="-1">
  <h1>{tr('page.title')}</h1>
  <Help />

  <div id="mapRow" class="mb-5 grid grid-cols-12">
    <CitySelect />
    <DataStatus />
    <AddressSearch />
    <ViewSwitch />
    <Nearby />
    <Filters />
    <StationList />
    <MapView narrow={selected !== null} />
    {#if selected}
      <!-- On phones, a sheet over the full-screen map; elsewhere, next to it. -->
      <div id="stationSheet" class="station-sheet">
        {#key selected.id}
          <StationPanel marker={selected} />
        {/key}
        {#if ui.booking}
          <ReservationBlock marker={selected} />
        {/if}
      </div>
    {/if}
  </div>
  <br />
</main>
<footer class="page-footer bg-brand-strong text-center">
  <div class="page-container">
    <div class="mb-5">
      <ReservationStatus />
    </div>
  </div>
  <div class="footer-copyright">
    <div class="page-container">
      <span><a href="mentions.html">{tr('footer.legal')}</a></span>
      · <span><a href="accessibilite.html">{tr('footer.accessibility')}</a></span>
      <span>
        · <span>{tr('footer.data')}</span>
        <a href={city.credit.url}>{city.credit.label}</a>
        (<a href="https://www.etalab.gouv.fr/licence-ouverte-open-licence/">
          {tr('footer.license')}
        </a>)
      </span>
    </div>
  </div>
</footer>

<Notice />
