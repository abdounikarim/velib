import { byId, html, scrollToElement } from './dom.ts'
import { t } from './i18n/index.ts'
import { stationView } from './station-list.ts'
import { VelibReservation } from './VelibReservation.ts'
import type { StationMarker } from './types.ts'

type PointerAction = 'down' | 'move' | 'up' | 'out'

export const VelibCanvas = {
  canvas: null as HTMLCanvasElement | null,
  ctx: null as CanvasRenderingContext2D | null,
  width: 0,
  height: 0,
  currX: 0,
  currY: 0,
  prevX: 0,
  prevY: 0,
  flag: false,
  dot_flag: false,
  clearCanvas() {
    byId('deleteCanvas').addEventListener('click', () => {
      VelibCanvas.context().clearRect(0, 0, VelibCanvas.width, VelibCanvas.height)
      byId<HTMLInputElement>('signatureName').value = ''
    })
  },
  createCanvas(marker: StationMarker) {
    const block =
      '<div id="divCanvas">' +
      `<canvas id="canvas" height="290" width="300" role="img" aria-label="${t('signature.label')}"></canvas>` +
      // Typing a name signs too: drawing is not possible for everyone (WCAG 2.5.7).
      `<p class="signature-typed"><label for="signatureName">${t('signature.typed')}</label>` +
      '<input id="signatureName" type="text" autocomplete="name"></p>' +
      '<div id="blockSubmit"><button class="button" id="valider"><span>' +
      t('button.confirm') +
      '</span> <i aria-hidden="true" class="material-icons">check_circle</i></button></div><br>' +
      '<div id="blockCancel"><button id="deleteCanvas" class="button button-danger"><span>' +
      t('button.clear') +
      '</span> <i aria-hidden="true" class="material-icons">cancel</i></button></div><br>' +
      '<div id="backToMap2"><button class="button button-secondary" id="btnback2"><span>' +
      t('button.back') +
      '</span> <i aria-hidden="true" class="material-icons">map</i></button></div>' +
      '</div>'
    byId('reservation').append(html(block))
    this.move()
    this.init()
    VelibReservation.validate(marker)
  },
  draw() {
    VelibCanvas.context().beginPath()
    VelibCanvas.context().moveTo(VelibCanvas.prevX, VelibCanvas.prevY)
    VelibCanvas.context().lineTo(VelibCanvas.currX, VelibCanvas.currY)
    VelibCanvas.context().strokeStyle = 'black'
    VelibCanvas.context().lineWidth = 5
    VelibCanvas.context().stroke()
    VelibCanvas.context().closePath()
  },
  events() {
    // Pointer Events cover the mouse, fingers and pens alike.
    const actions: Record<string, PointerAction> = {
      pointerdown: 'down',
      pointermove: 'move',
      pointerup: 'up',
      pointercancel: 'up',
      pointerleave: 'out',
    }
    Object.keys(actions).forEach((type) => {
      VelibCanvas.element().addEventListener(type, (e) => {
        if (!(e instanceof PointerEvent)) return
        VelibCanvas.launch(actions[type], e)
      })
    })
  },
  /** The signature canvas, once initCanvas has found it. */
  element(): HTMLCanvasElement {
    if (!VelibCanvas.canvas) {
      throw new Error('The signature canvas is not initialized')
    }
    return VelibCanvas.canvas
  },
  /** Its 2D drawing context. */
  context(): CanvasRenderingContext2D {
    if (!VelibCanvas.ctx) {
      throw new Error('The signature canvas has no 2D context')
    }
    return VelibCanvas.ctx
  },
  hasSignature() {
    const typed = document.querySelector<HTMLInputElement>('#signatureName')?.value.trim()
    if (typed) return true
    const pixels = VelibCanvas.context().getImageData(
      0,
      0,
      VelibCanvas.width,
      VelibCanvas.height,
    ).data
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 0) {
        return true
      }
    }
    return false
  },
  init() {
    VelibCanvas.initCanvas()
    VelibCanvas.events()
    VelibCanvas.clearCanvas()
  },
  initCanvas() {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')
    if (!canvas) {
      throw new Error('The signature canvas is missing')
    }
    VelibCanvas.canvas = canvas
    VelibCanvas.ctx = canvas.getContext('2d')
    VelibCanvas.height = canvas.height
    VelibCanvas.width = canvas.width
    VelibCanvas.currX = 0
    VelibCanvas.currY = 0
    VelibCanvas.prevX = 0
    VelibCanvas.prevY = 0
    VelibCanvas.flag = false
    VelibCanvas.dot_flag = false
  },
  launch(action: PointerAction, e: PointerEvent) {
    e.preventDefault()
    // The canvas is drawn at a different size than its pixel size.
    const canvas = VelibCanvas.element()
    const rect = canvas.getBoundingClientRect()
    const eX = ((e.clientX - rect.left) * canvas.width) / rect.width
    const eY = ((e.clientY - rect.top) * canvas.height) / rect.height
    if (action == 'down') {
      VelibCanvas.prevX = VelibCanvas.currX
      VelibCanvas.prevY = VelibCanvas.currY
      VelibCanvas.currX = eX
      VelibCanvas.currY = eY
      VelibCanvas.flag = true
      VelibCanvas.dot_flag = true
      if (VelibCanvas.dot_flag) {
        VelibCanvas.context().beginPath()
        VelibCanvas.context().fillStyle = 'black'
        VelibCanvas.context().fillRect(VelibCanvas.currX, VelibCanvas.currY, 2, 2)
        VelibCanvas.context().closePath()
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
  move() {
    byId('btnback2').addEventListener('click', () => scrollToElement(stationView()))
  },
}
