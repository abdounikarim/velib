import { describe, it, expect } from 'vitest'
import { loadScript } from './support/load-script.js'

const VelibCanvas = loadScript('VelibCanvas.js', 'VelibCanvas')

describe('VelibCanvas.initCanvas', () => {
  it('resets every coordinate and flag of the previous signature', () => {
    const canvas = { width: 300, height: 290, getContext: () => ({}) }
    globalThis.document = { querySelector: () => canvas }
    Object.assign(VelibCanvas, { currX: 12, currY: 34, prevX: 56, prevY: 78, flag: true })

    VelibCanvas.initCanvas()

    expect(VelibCanvas).toMatchObject({
      currX: 0,
      currY: 0,
      prevX: 0,
      prevY: 0,
      flag: false,
      dot_flag: false,
    })
    delete globalThis.document
  })
})
