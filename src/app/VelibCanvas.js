var VelibCanvas = {
  clearCanvas: function () {
    $('#deleteCanvas').click(function () {
      VelibCanvas.ctx.clearRect(0, 0, VelibCanvas.width, VelibCanvas.height)
    })
  },
  createCanvas: function (marker) {
    var block =
      '<div id="divCanvas">' +
      '<canvas id="canvas" height="290" width="300"></canvas>' +
      '<div id="blockSubmit"><button class="btn" id="valider"><span class="span_btn">Valider la réservation</span> <i class="material-icons">check_circle</i></button></div><br>' +
      '<div id="blockCancel"><button id="deleteCanvas" class="btn waves-effect waves-light red darken-2"><span class="span_btn">Effacer la signature</span> <i class="material-icons">cancel</i></button></div><br>' +
      '<div id="backToMap2"><button class="blue darken-1 waves-effect waves-light btn" id="btnback2"><span class="span_btn">Retour à la carte</span> <i class="material-icons">map</i></button></div>' +
      '</div>'
    $(block).appendTo('#reservation')
    this.move()
    this.init()
    VelibReservation.validate(marker)
  },
  draw: function () {
    VelibCanvas.ctx.beginPath()
    VelibCanvas.ctx.moveTo(VelibCanvas.prevX, VelibCanvas.prevY)
    VelibCanvas.ctx.lineTo(VelibCanvas.currX, VelibCanvas.currY)
    VelibCanvas.ctx.strokeStyle = 'black'
    VelibCanvas.ctx.lineWidth = 5
    VelibCanvas.ctx.stroke()
    VelibCanvas.ctx.closePath()
  },
  events: function () {
    // Pointer Events cover the mouse, fingers and pens alike.
    var actions = {
      pointerdown: 'down',
      pointermove: 'move',
      pointerup: 'up',
      pointercancel: 'up',
      pointerleave: 'out',
    }
    Object.keys(actions).forEach(function (type) {
      VelibCanvas.canvas.addEventListener(type, function (e) {
        VelibCanvas.launch(actions[type], e)
      })
    })
  },
  hasSignature: function () {
    var pixels = VelibCanvas.ctx.getImageData(0, 0, VelibCanvas.width, VelibCanvas.height).data
    for (var i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 0) {
        return true
      }
    }
    return false
  },
  init: function () {
    VelibCanvas.initCanvas()
    VelibCanvas.events()
    VelibCanvas.clearCanvas()
  },
  initCanvas: function () {
    VelibCanvas.canvas = document.querySelector('#canvas')
    VelibCanvas.ctx = VelibCanvas.canvas.getContext('2d')
    VelibCanvas.height = VelibCanvas.canvas.height
    VelibCanvas.width = VelibCanvas.canvas.width
    VelibCanvas.currX = 0
    VelibCanvas.currY = 0
    VelibCanvas.prevX = 0
    VelibCanvas.prevY = 0
    VelibCanvas.flag = false
    VelibCanvas.dot_flag = false
  },
  launch: function (action, e) {
    e.preventDefault()
    // The canvas is drawn at a different size than its pixel size.
    var rect = VelibCanvas.canvas.getBoundingClientRect()
    var eX = ((e.clientX - rect.left) * VelibCanvas.canvas.width) / rect.width
    var eY = ((e.clientY - rect.top) * VelibCanvas.canvas.height) / rect.height
    if (action == 'down') {
      VelibCanvas.prevX = VelibCanvas.currX
      VelibCanvas.prevY = VelibCanvas.currY
      VelibCanvas.currX = eX
      VelibCanvas.currY = eY
      VelibCanvas.flag = true
      VelibCanvas.dot_flag = true
      if (VelibCanvas.dot_flag) {
        VelibCanvas.ctx.beginPath()
        VelibCanvas.ctx.fillStyle = 'black'
        VelibCanvas.ctx.fillRect(VelibCanvas.currX, VelibCanvas.currY, 2, 2)
        VelibCanvas.ctx.closePath()
        VelibCanvas.dot_flag = false
      }
    }
    if (action == 'up' || action == 'out') {
      VelibCanvas.flag = false
    }
    if (action == 'move') {
      if (VelibCanvas.flag) {
        VelibCanvas.prevX = VelibCanvas.currX
        VelibCanvas.prevY = VelibCanvas.currY
        VelibCanvas.currX = eX
        VelibCanvas.currY = eY
        VelibCanvas.draw()
      }
    }
  },
  move: function () {
    $('#btnback2').click(function () {
      var elem = $('#map')
      $('html, body').animate(
        {
          scrollTop: elem.offset().top,
        },
        1000,
      )
    })
  },
  responsive: function () {
    var width = $(window).width()
    return width
  },
}

// Shared as a global until the app is split into ES modules.
window.VelibCanvas = VelibCanvas
