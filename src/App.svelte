<script lang="ts">
  // The whole map page. The modules in src/app/ still drive it through the
  // element ids: the next steps turn each part into its own component.
</script>

<a href="#main" class="skip-link" data-i18n="nav.skip">Aller au contenu</a>
<nav class="bg-brand">
  <div class="nav-wrapper page-container">
    <a id="logo-container" href="index.html" class="brand-logo">
      <i aria-hidden="true" class="material-icons logoBike">directions_bike</i> Velib
    </a>
    <button
      id="menuButton"
      type="button"
      class="cursor-pointer px-2 text-white lg:hidden"
      aria-label="Menu"
      data-i18n-attr="aria-label:nav.menu"
      aria-controls="nav-mobile"
      aria-expanded="false"
    >
      <i aria-hidden="true" class="material-icons">menu</i>
    </button>
    <ul class="ml-auto hidden lg:flex">
      <li>
        <a href="#index-banner">
          <i aria-hidden="true" class="material-icons">slideshow</i>
          <span data-i18n="nav.slideshow">Diaporama</span>
        </a>
      </li>
      <li>
        <a href="#map">
          <i aria-hidden="true" class="material-icons">map</i>
          <span data-i18n="nav.map">Carte</span>
        </a>
      </li>
    </ul>
    <div class="ml-auto flex items-center lg:ml-4">
      <label for="language" class="sr-only" data-i18n="nav.language">Langue</label>
      <select id="language" class="language-select"></select>
    </div>
  </div>
</nav>
<dialog id="nav-mobile" class="side-menu" aria-label="Menu" data-i18n-attr="aria-label:nav.menu">
  <button
    id="menuClose"
    type="button"
    class="side-menu-close"
    aria-label="Fermer le menu"
    data-i18n-attr="aria-label:nav.closeMenu"
  >
    <i aria-hidden="true" class="material-icons">close</i>
  </button>
  <ul>
    <li>
      <a href="#index-banner">
        <i aria-hidden="true" class="material-icons">slideshow</i>
        <span data-i18n="nav.slideshow">Diaporama</span>
      </a>
    </li>
    <li>
      <a href="#map">
        <i aria-hidden="true" class="material-icons">map</i>
        <span data-i18n="nav.map">Carte</span>
      </a>
    </li>
  </ul>
</dialog>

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
      <section
        id="index-banner"
        class="slideshow col-span-12 px-3 md:col-span-4"
        aria-roledescription="carrousel"
        aria-label="Diaporama : comment utiliser l'application"
        data-i18n-attr="aria-roledescription:slideshow.roledescription; aria-label:slideshow.label"
      >
        <!-- A scrollable region must be reachable with the keyboard. -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <ul
          class="slideshow-track"
          tabindex="0"
          aria-label="Diapositives"
          data-i18n-attr="aria-label:slideshow.slides"
        >
          <li
            class="slideshow-slide"
            aria-roledescription="diapositive"
            aria-label="1 sur 6"
            data-slide="1"
          >
            <img
              src="images/slider/image1.png"
              data-i18n-attr="alt:slideshow.alt1"
              alt="Légende de la carte : regroupements de 1000 stations ou plus en rose, de 100 ou plus en rouge, de 10 ou plus en jaune, de moins de 10 en bleu"
            />
          </li>
          <li
            class="slideshow-slide"
            aria-roledescription="diapositive"
            aria-label="2 sur 6"
            data-slide="2"
          >
            <img
              src="images/slider/image2.png"
              data-i18n-attr="alt:slideshow.alt2"
              alt="Légende de la carte : marqueur vert, station ouverte avec vélos disponibles ; bleu, station ouverte sans vélos disponibles ; rouge, station fermée ; turquoise, réservation en cours"
            />
          </li>
          <li
            class="slideshow-slide"
            aria-roledescription="diapositive"
            aria-label="3 sur 6"
            data-slide="3"
          >
            <img
              src="images/slider/image3.png"
              data-i18n-attr="alt:slideshow.alt3"
              alt="Carte de la ville avec les stations regroupées : chaque cercle indique le nombre de stations qu'il contient"
            />
          </li>
          <li
            class="slideshow-slide"
            aria-roledescription="diapositive"
            aria-label="4 sur 6"
            data-slide="4"
          >
            <img
              src="images/slider/image4.png"
              data-i18n-attr="alt:slideshow.alt4"
              alt="Carte zoomée sur un quartier : chaque marqueur est une station, de la couleur de son état"
            />
          </li>
          <li
            class="slideshow-slide"
            aria-roledescription="diapositive"
            aria-label="5 sur 6"
            data-slide="5"
          >
            <img
              src="images/slider/image5.png"
              data-i18n-attr="alt:slideshow.alt5"
              alt="Fiche d'une station : nom, adresse, vélos et emplacements disponibles, station bonus, état, et bouton Réserver"
            />
          </li>
          <li
            class="slideshow-slide"
            aria-roledescription="diapositive"
            aria-label="6 sur 6"
            data-slide="6"
          >
            <img
              src="images/slider/image6.png"
              data-i18n-attr="alt:slideshow.alt6"
              alt="Bloc de réservation : zone de signature, boutons Valider la réservation et Effacer la signature"
            />
          </li>
        </ul>
        <div class="slideshow-controls">
          <button
            type="button"
            class="slideshow-prev"
            aria-label="Diapositive précédente"
            data-i18n-attr="aria-label:slideshow.previous"
          >
            <i aria-hidden="true" class="material-icons">chevron_left</i>
          </button>
          <div class="slideshow-dots"></div>
          <button
            type="button"
            class="slideshow-next"
            aria-label="Diapositive suivante"
            data-i18n-attr="aria-label:slideshow.next"
          >
            <i aria-hidden="true" class="material-icons">chevron_right</i>
          </button>
        </div>
      </section>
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

<dialog id="notice" aria-labelledby="noticeMessage">
  <p id="noticeMessage"></p>
  <form method="dialog">
    <!-- In a dialog, autofocus puts the focus on its button. -->
    <!-- svelte-ignore a11y_autofocus -->
    <button class="button" type="submit" autofocus data-i18n="notice.ok">OK</button>
  </form>
</dialog>
