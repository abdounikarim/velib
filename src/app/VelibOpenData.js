var VelibOpenData = {
  url:
    'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=' +
    window.VELIB_CONFIG.jcdecauxApiKey,
  locations: [],
  getData: function () {
    $.getJSON(VelibOpenData.url, function (data) {
      $.each(data, function (key, value) {
        VelibOpenData.locations.push(value)
      })
      VelibMarker.initMarkers(VelibOpenData.locations)
    })
  },
}

// Shared as a global until the app is split into ES modules.
window.VelibOpenData = VelibOpenData
