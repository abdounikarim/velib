import { expect } from '@playwright/test'

/**
 * Scrolls the signature canvas into view and returns its box once the page is
 * still: while a block fades out above it, the canvas moves when that block
 * goes, and a stroke drawn from the old box would miss it.
 */
export async function canvasBox(page) {
  const canvas = page.locator('#canvas')
  // Svelte's transitions run as script animations, not CSS ones such as the
  // bounce of the reserved station's pin.
  const transitions = () =>
    page.evaluate(() => document.getAnimations().filter((a) => a.constructor === Animation).length)
  await expect.poll(transitions).toBe(0)
  await canvas.scrollIntoViewIfNeeded()
  return canvas.boundingBox()
}

/** Draws a short stroke on the signature canvas with the mouse. */
export async function signWithMouse(page) {
  const box = await canvasBox(page)
  await page.mouse.move(box.x + 40, box.y + 40)
  await page.mouse.down()
  await page.mouse.move(box.x + 120, box.y + 80, { steps: 10 })
  await page.mouse.move(box.x + 200, box.y + 60, { steps: 10 })
  await page.mouse.up()
}

/** Returns true when at least one pixel of the signature canvas is drawn. */
export function canvasHasDrawing(page) {
  return page.locator('#canvas').evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
    return data.some((value, index) => index % 4 === 3 && value > 0)
  })
}

/**
 * Returns true when the canvas pixel under the given point, in CSS pixels
 * from the top-left corner of the canvas, is drawn.
 */
export function canvasIsDrawnAt(page, x, y) {
  return page.locator('#canvas').evaluate(
    (canvas, point) => {
      const rect = canvas.getBoundingClientRect()
      const pixelX = Math.round((point.x * canvas.width) / rect.width)
      const pixelY = Math.round((point.y * canvas.height) / rect.height)
      const { data } = canvas.getContext('2d').getImageData(pixelX - 1, pixelY - 1, 3, 3)
      return data.some((value, index) => index % 4 === 3 && value > 0)
    },
    { x, y },
  )
}
