var VelibReservation = {
  checkSession: function () {
    if (sessionStorage.getItem('date')) {
      this.countDown()
    }
  },
  checkStation: function (marker) {
    if (sessionStorage.getItem('station') == marker.name) {
      $('#btnreservation')
        .html(
          '<span class="span_btn">Réservation en cours</span> <i class="material-icons">directions_bike</i>',
        )
        .addClass('disabled')
        // Replaces the handler that opens a reservation, without stacking.
        .off('click')
        .on('click', function () {
          alert('Vous avez déjà réservé un vélo dans cette station')
          $('#reservation').remove()
        })
    }
  },
  interval: null,
  countDown: function () {
    // Only one countdown at a time, even after a new reservation.
    clearInterval(VelibReservation.interval)
    VelibReservation.interval = setInterval(function () {
      var dateExp = Number(sessionStorage.getItem('date')) + 1000 * 60 * 20
      var dateNow = new Date().getTime()
      var expiration = dateExp - dateNow
      var min = Math.floor((expiration % (1000 * 60 * 60)) / (1000 * 60))
      var sec = Math.floor((expiration % (1000 * 60)) / 1000)
      if (min >= 0 && sec >= 0) {
        $('#isReservation').html(
          '1 réservation à la station : ' +
            VelibInfo.escape(sessionStorage.getItem('station')) +
            ' pendant ' +
            min +
            ' minutes et ' +
            sec +
            ' secondes',
        )
      } else {
        clearInterval(VelibReservation.interval)
        $('#isReservation').html('Réservation expirée')
      }
    }, 1000)
  },
  createBlock: function (marker) {
    this.removeBlock()
    var block =
      '<div id="reservation" class="grid-example col s12 m6 l4 xl3 green accent-3"><h4>Réservation</h4><p>Réserver un vélo à la station : <br>' +
      VelibInfo.escape(marker.name) +
      '</p></div>'
    $(block).insertAfter('#infos').hide().fadeIn(2000)
    if (VelibInfo.responsive() < 600) {
      this.move()
    }
    VelibCanvas.createCanvas(marker)
  },
  destroyBlock: function () {
    // Removes this block only, not one opened meanwhile for another station.
    var block = $('#reservation')
    block.fadeOut(800, function () {
      block.remove()
    })
  },
  move: function () {
    var elem = $('#reservation')
    $('html, body').animate(
      {
        scrollTop: elem.offset().top,
      },
      1000,
    )
  },
  removeBike: function (marker) {
    // Computed from the station data, not from the number on screen, so
    // that showing the panel again never takes off another bike.
    if (sessionStorage.getItem('station') == marker.name) {
      var left = Math.max(marker.available_bikes - 1, 0)
      $('#available_bike').text(left)
      sessionStorage.setItem('bikes', left)
    }
  },
  removeBlock: function () {
    $('#reservation').remove()
  },
  sessionSave: function (date, marker) {
    sessionStorage.setItem('date', date)
    sessionStorage.setItem('station', marker.name)
    sessionStorage.setItem('bikes', marker.available_bikes)
  },
  validate: function (marker) {
    $('#valider').click(function () {
      if (!VelibCanvas.hasSignature()) {
        alert('Veuillez signer avant de valider la réservation')
        return
      }
      VelibMarker.stop()
      var dateNow = new Date().getTime()
      VelibReservation.sessionSave(dateNow, marker)
      VelibReservation.checkStation(marker)
      VelibReservation.countDown()
      VelibReservation.removeBike(marker)
      VelibMarker.check(marker)
      VelibReservation.destroyBlock()
    })
  },
}

// Shared as a global until the app is split into ES modules.
window.VelibReservation = VelibReservation
