// Globals that the page sets up outside the modules.
interface Window {
  jQuery: JQueryStatic
  $: JQueryStatic
}

// Materialize 0.100 jQuery plugins used by the app.
interface JQuery {
  sideNav(): JQuery
  carousel(options?: { indicators?: boolean }): JQuery
}
