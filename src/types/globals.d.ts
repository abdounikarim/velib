// Globals that the page sets up outside the modules.
interface Window {
  /** Filled in by Vite from the environment, see index.html. */
  VELIB_CONFIG: { jcdecauxApiKey: string }
  jQuery: JQueryStatic
  $: JQueryStatic
}

// Materialize 0.100 jQuery plugins used by the app.
interface JQuery {
  sideNav(): JQuery
  carousel(options?: { indicators?: boolean }): JQuery
}
