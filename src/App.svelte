<script lang="ts">
  // The map page. The modules in src/app/ still drive the parts that are not
  // components yet, through their element ids.
  import { ui } from './app/ui.svelte.ts'
  import DataStatus from './components/DataStatus.svelte'
  import Nav from './components/Nav.svelte'
  import ReservationBlock from './components/ReservationBlock.svelte'
  import ReservationStatus from './components/ReservationStatus.svelte'
  import StationPanel from './components/StationPanel.svelte'
  import Notice from './components/Notice.svelte'
  import Slideshow from './components/Slideshow.svelte'
  import StationList from './components/StationList.svelte'
  import ViewSwitch from './components/ViewSwitch.svelte'

  // The open station, as a copy that follows each refresh.
  const selected = $derived(ui.selected)
</script>

<a href="#main" class="skip-link" data-i18n="nav.skip">Aller au contenu</a>
<Nav />

<main id="main" tabindex="-1">
  <h1 data-i18n="page.title">Réservation de vélibs</h1>
  <div id="slider_infos" class="text-center">
    <h2 data-i18n="intro.heading">Avant de réserver !</h2>
    <p data-i18n="intro.text">
      Voici les informations concernant notre application de réservation de vélibs :
    </p>
  </div>
  <div class="mb-5">
    <div class="block_infos_slider grid grid-cols-12">
      <div class="infos_slider col-span-12 px-3 md:col-span-4 md:col-start-3">
        <h3 data-i18n="intro.tips">Quelques informations utiles</h3>
        <ul>
          <li data-i18n="intro.step1">Étape 1 : Cliquez sur un regroupement de marqueur</li>
          <li data-i18n="intro.step2">Étape 2 : Choisissez votre station</li>
          <li data-i18n="intro.step3">Étape 3 : Appuyez sur réserver</li>
          <li data-i18n="intro.step4">Étape 4 : Signez et validez</li>
        </ul>
        <p class="text-center" data-i18n="intro.pickup">Vous pouvez récupérer votre vélib</p>
        <p class="text-center"><img class="bike" src="images/bike.svg" alt="" /></p>
      </div>
      <Slideshow />
    </div>
  </div>

  <div id="mapRow" class="mb-5 grid grid-cols-12">
    <DataStatus />
    <ViewSwitch />
    <StationList />
    <div
      id="map"
      class={['station-view col-span-12', selected && 'lg:col-span-8 xl:col-span-9']}
      hidden={ui.view !== 'map'}
    ></div>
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
      <span><a href="mentions.html" data-i18n="footer.legal">Mentions légales</a></span>
      <span>
        · <span data-i18n="footer.data">Données :</span>
        <a
          href="https://transport.data.gouv.fr/datasets/stations-velov-de-la-metropole-de-lyon-disponibilites-temps-reel"
        >
          Vélo'v, Métropole de Lyon
        </a>
        (<a
          href="https://www.etalab.gouv.fr/licence-ouverte-open-licence/"
          data-i18n="footer.license"
        >
          Licence Ouverte 2.0
        </a>)
      </span>
    </div>
  </div>
</footer>

<Notice />
