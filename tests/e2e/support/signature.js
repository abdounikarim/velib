/** Draws a short stroke on the signature canvas with the mouse. */
export async function signWithMouse(page) {
  const canvas = page.locator('#canvas')
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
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
