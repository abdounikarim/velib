var VelibOpenData = {
    url:'https://api.jcdecaux.com/vls/v1/stations?contract=Lyon&apiKey=YOUR_JCDECAUX_API_KEY',
    locations: [],
    getData: function() {
        $.getJSON(VelibOpenData.url, function (data) {
            $.each(data, function( key, value ) {
                VelibOpenData.locations.push(value);
            });
            VelibMarker.initMarkers(VelibOpenData.locations);
        });
    },
};