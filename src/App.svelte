<script lang="ts">
  // The map page. The modules in src/app/ still drive the parts that are not
  // components yet, through their element ids.
  import Nav from './components/Nav.svelte'
  import Notice from './components/Notice.svelte'
  import Slideshow from './components/Slideshow.svelte'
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
    <div id="dataLoading" class="col-span-12 px-3 text-center" role="status" hidden>
      <p data-i18n="data.loading">Chargement des stations…</p>
      <progress
        class="w-full"
        aria-label="Chargement des stations"
        data-i18n-attr="aria-label:data.loading"
      ></progress>
    </div>
    <div
      id="dataStale"
      class="col-span-12 mx-3 my-2 rounded-sm bg-amber-100 p-6 text-center shadow"
      role="status"
      hidden
    >
      <p id="dataStaleText"></p>
    </div>
    <div
      id="dataError"
      class="col-span-12 mx-3 my-2 rounded-sm bg-red-100 p-6 text-center shadow"
      role="alert"
      hidden
    >
      <p data-i18n="data.error">
        Impossible de charger les stations. Vérifiez votre connexion, puis réessayez.
      </p>
      <button id="retryData" class="button button-danger" type="button" data-i18n="data.retry">
        Réessayer
      </button>
    </div>
    <div
      class="col-span-12 mb-2 flex gap-2 px-3"
      role="group"
      aria-label="Affichage des stations"
      data-i18n-attr="aria-label:view.group"
    >
      <button id="viewMap" class="button button-secondary" type="button" aria-pressed="true">
        <i aria-hidden="true" class="material-icons">map</i>
        <span data-i18n="view.map">Carte</span>
      </button>
      <button id="viewList" class="button button-secondary" type="button" aria-pressed="false">
        <i aria-hidden="true" class="material-icons">list</i>
        <span data-i18n="view.list">Liste</span>
      </button>
    </div>
    <section
      id="stationList"
      class="station-view col-span-12 px-3"
      aria-labelledby="stationListTitle"
      hidden
    >
      <h3 id="stationListTitle" data-i18n="list.title">Liste des stations</h3>
      <label for="stationSearch" data-i18n="list.search">
        Rechercher une station (nom ou adresse)
      </label>
      <input id="stationSearch" type="search" class="station-search" autocomplete="off" />
      <p id="stationCount" aria-live="polite"></p>
      <ul id="stations" class="station-items"></ul>
    </section>
    <div id="map" class="station-view col-span-12"></div>
  </div>
  <br />
</main>
<footer class="page-footer bg-brand-strong text-center">
  <div class="page-container">
    <div class="mb-5">
      <p id="isReservation" class="text-white" data-i18n="reservation.none">
        Aucune réservation en cours
      </p>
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
