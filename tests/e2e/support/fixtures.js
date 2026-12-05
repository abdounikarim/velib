import { readFileSync } from 'node:fs'
import { test as base, expect } from '@playwright/test'

export const stations = JSON.parse(
  readFileSync(new URL('./stations.json', import.meta.url), 'utf8')
)

/**
 * Fake Google Maps API, installed before any page script runs. It records
 * every marker in window.__markers so tests can trigger marker clicks.
 *
 * The app creates markers as soon as the JCDecaux response arrives, which
 * fails if the Maps script has not loaded yet (known race condition, B18).
 * Defining google.maps up front keeps the tests deterministic.
 */
function installFakeGoogleMaps() {
  window.__markers = []
  function Marker(options) {
    Object.assign(this, options)
    this.listeners = {}
    this.animation = null
    window.__markers.push(this)
  }
  Marker.prototype.addListener = function (event, handler) {
    this.listeners[event] = handler
  }
  Marker.prototype.setAnimation = function (animation) {
    this.animation = animation
  }
  window.google = {
    maps: {
      Map: function (element, options) {
        this.options = options
        element.dataset.testMap = 'ready'
        element.dataset.testCenter = options.center.lat + ',' + options.center.lng
      },
      Marker: Marker,
      Animation: { BOUNCE: 1 },
    },
  }
}

/**
 * Stand-in for the Maps script: like the real API, it calls the callback
 * given in the script URL once the page scripts are loaded.
 */
function mapsScript(callback) {
  return `
    function runCallback() {
      ${callback}();
    }
    if (document.readyState === 'complete') {
      runCallback();
    } else {
      window.addEventListener('load', runCallback);
    }
  `
}

const fakeMarkerClusterer = `
  window.MarkerClusterer = function (map, markers) {
    window.__clusteredMarkers = markers.length;
  };
`

export const test = base.extend({
  // Stub every third-party service so tests are fast, free and stable.
  page: async ({ page }, use) => {
    await page.addInitScript(installFakeGoogleMaps)
    await page.route('https://maps.googleapis.com/maps/api/js**', (route) => {
      const callback = new URL(route.request().url()).searchParams.get('callback')
      return route.fulfill({
        contentType: 'text/javascript',
        body: mapsScript(callback),
      })
    })
    await page.route('https://developers.google.com/**/markerclusterer.js', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: fakeMarkerClusterer })
    )
    await page.route('https://api.jcdecaux.com/vls/v1/stations**', (route) =>
      route.fulfill({ json: stations })
    )
    await use(page)
  },
})

/** Simulates a click on the map marker of the given station. */
export async function clickStation(page, name) {
  await page.waitForFunction(
    (stationName) => (window.__markers || []).some((marker) => marker.name === stationName),
    name
  )
  await page.evaluate((stationName) => {
    window.__markers.find((marker) => marker.name === stationName).listeners.click()
  }, name)
}

export { expect }
