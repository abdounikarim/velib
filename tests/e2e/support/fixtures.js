import { readFileSync } from 'node:fs'
import { test as base, expect } from '@playwright/test'

export const stations = JSON.parse(
  readFileSync(new URL('./stations.json', import.meta.url), 'utf8'),
)

/** Base URL of the Vélo'v GBFS feed, the default station source. */
export const GBFS_URL = 'https://download.data.grandlyon.com/files/rdata/jcd_jcdecaux.jcdvelov'

/** The test stations as the GBFS station_information and station_status feeds give them. */
export function gbfsFeeds(list = stations) {
  const feed = (items) => ({ last_updated: 0, ttl: 60, version: '2.3', data: { stations: items } })
  return {
    station_information: feed(
      list.map((s) => ({
        station_id: String(s.number),
        name: s.name,
        lat: s.position.lat,
        lon: s.position.lng,
        address: s.address,
        capacity: s.bike_stands,
        _is_bonus: s.bonus,
      })),
    ),
    station_status: feed(
      list.map((s) => ({
        station_id: String(s.number),
        num_bikes_available: s.available_bikes,
        num_docks_available: s.available_bike_stands,
        is_installed: true,
        is_renting: s.status === 'OPEN',
        is_returning: s.status === 'OPEN',
        last_reported: Math.floor(s.last_update / 1000),
      })),
    ),
  }
}

/** Serves the given stations from the GBFS feed. */
export async function routeStations(page, list = stations) {
  const feeds = gbfsFeeds(list)
  await page.route(`${GBFS_URL}/*.json`, (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop().replace('.json', '')
    return feeds[name] ? route.fulfill({ json: feeds[name] }) : route.fulfill({ status: 404 })
  })
}

/**
 * Fake Google Maps API, installed before any page script runs. It records
 * every marker in window.__markers so tests can trigger marker clicks.
 *
 * It is defined before the page scripts run, then the stand-in Maps script
 * below makes it available through google.maps.importLibrary.
 */
function installFakeGoogleMaps() {
  window.__markers = []
  function AdvancedMarkerElement(options) {
    Object.assign(this, options)
    this.listeners = {}
    window.__markers.push(this)
  }
  AdvancedMarkerElement.prototype.addEventListener = function (event, handler) {
    this.listeners[event] = handler
  }
  function PinElement(options) {
    Object.assign(this, options)
    this.element = document.createElement('div')
  }
  // The marker clusterer extends OverlayView. The fake records each
  // clusterer in window.__clusterers when it is attached to the map.
  window.__clusterers = []
  function OverlayView() {}
  OverlayView.prototype.setMap = function (map) {
    this.fakeMap = map
    window.__clusterers.push(this)
  }
  OverlayView.prototype.getMap = function () {
    return this.fakeMap
  }
  window.google = {
    maps: {
      Map: function (element, options) {
        this.options = options
        element.dataset.testMap = 'ready'
        element.dataset.testCenter = options.center.lat + ',' + options.center.lng
        element.dataset.testMapId = options.mapId
      },
      marker: { AdvancedMarkerElement, PinElement },
      OverlayView: OverlayView,
    },
  }
}

/**
 * Stand-in for the Maps script loaded by @googlemaps/js-api-loader: like the
 * real one, it installs google.maps.importLibrary, then calls the callback
 * given in the script URL.
 */
function mapsScript(callback) {
  return `
    google.maps.importLibrary = async () => google.maps;
    ${callback}();
  `
}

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
    await routeStations(page)
    await use(page)
  },
})

/** Returns the state the marker of a station shows: green, blue, red or reserved. */
export function markerState(page, name) {
  return page.evaluate(
    (stationName) =>
      (window.__markers || []).find((marker) => marker.title === stationName)?.content?.dataset
        .state,
    name,
  )
}

/** Simulates a click on the map marker of the given station. */
export async function clickStation(page, name) {
  await page.waitForFunction(
    (stationName) => (window.__markers || []).some((marker) => marker.title === stationName),
    name,
  )
  await page.evaluate((stationName) => {
    window.__markers.find((marker) => marker.title === stationName).listeners['gmp-click']()
  }, name)
}

export { expect }
