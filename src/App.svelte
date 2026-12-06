<script lang="ts">
  // The map page.
  import { onMount } from 'svelte'
  import { current, tr } from './app/i18n/reactive.svelte.ts'
  import { ui } from './app/ui.svelte.ts'
  import { VelibOpenData } from './app/VelibOpenData.ts'
  import MapView from './components/MapView.svelte'
  import AddressSearch from './components/AddressSearch.svelte'
  import DataStatus from './components/DataStatus.svelte'
  import Filters from './components/Filters.svelte'
  import Nav from './components/Nav.svelte'
  import Nearby from './components/Nearby.svelte'
  import ReservationBlock from './components/ReservationBlock.svelte'
  import ReservationStatus from './components/ReservationStatus.svelte'
  import StationPanel from './components/StationPanel.svelte'
  import Notice from './components/Notice.svelte'
  import Slideshow from './components/Slideshow.svelte'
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
  })

  // The open station, as a copy that follows each refresh.
  const selected = $derived(ui.selected)
</script>

<a href="#main" class="skip-link">{tr('nav.skip')}</a>
<Nav />

<main id="main" tabindex="-1">
  <h1>{tr('page.title')}</h1>
  <div id="slider_infos" class="text-center">
    <h2>{tr('intro.heading')}</h2>
    <p>{tr('intro.text')}</p>
  </div>
  <div class="mb-5">
    <div class="block_infos_slider grid grid-cols-12">
      <div class="infos_slider col-span-12 px-3 md:col-span-4 md:col-start-3">
        <h3>{tr('intro.tips')}</h3>
        <ul>
          <li>{tr('intro.step1')}</li>
          <li>{tr('intro.step2')}</li>
          <li>{tr('intro.step3')}</li>
          <li>{tr('intro.step4')}</li>
        </ul>
        <p class="text-center">{tr('intro.pickup')}</p>
        <p class="text-center"><img class="bike" src="images/bike.svg" alt="" /></p>
      </div>
      <Slideshow />
    </div>
  </div>

  <div id="mapRow" class="mb-5 grid grid-cols-12">
    <DataStatus />
    <AddressSearch />
    <ViewSwitch />
    <Nearby />
    <Filters />
    <StationList />
    <MapView narrow={selected !== null} />
    {#if selected}
      {#key selected.id}
        <StationPanel marker={selected} />
      {/key}
      {#if ui.booking}
        <ReservationBlock marker={selected} />
      {/if}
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
      <span>
        · <span>{tr('footer.data')}</span>
        <a
          href="https://transport.data.gouv.fr/datasets/stations-velov-de-la-metropole-de-lyon-disponibilites-temps-reel"
        >
          Vélo'v, Métropole de Lyon
        </a>
        (<a href="https://www.etalab.gouv.fr/licence-ouverte-open-licence/">
          {tr('footer.license')}
        </a>)
      </span>
    </div>
  </div>
</footer>

<Notice />
