import { afterEach, describe, it, expect } from 'vitest'
import { showNotice } from '../../src/app/notice.ts'
import { ui } from '../../src/app/ui.svelte.ts'

describe('showNotice', () => {
  afterEach(() => {
    ui.notice = null
  })

  it('gives the notice dialog its message', () => {
    showNotice('Fermée')
    expect(ui.notice).toBe('Fermée')
  })

  it('shows the latest message when the dialog is already open', () => {
    showNotice('Premier')
    showNotice('Second')
    expect(ui.notice).toBe('Second')
  })
})
