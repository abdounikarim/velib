import { describe, it, expect, vi } from 'vitest'
import { VelibCanvas } from '../../src/app/VelibCanvas.js'

describe('VelibCanvas.initCanvas', () => {
  it('resets every coordinate and flag of the previous signature', () => {
    const canvas = { width: 300, height: 290, getContext: () => ({}) }
    vi.spyOn(document, 'querySelector').mockReturnValue(canvas)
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
    vi.restoreAllMocks()
  })
})
