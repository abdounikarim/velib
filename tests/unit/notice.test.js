import { beforeEach, describe, it, expect } from 'vitest'
import { showNotice } from '../../src/app/notice.ts'

describe('showNotice', () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<dialog id="notice"><p id="noticeMessage"></p><form method="dialog"><button>OK</button></form></dialog>'
  })

  it('opens the dialog with the message, as text', () => {
    showNotice('<b>Fermée</b>')

    const dialog = document.getElementById('notice')
    expect(dialog.open).toBe(true)
    expect(document.getElementById('noticeMessage').textContent).toBe('<b>Fermée</b>')
    expect(dialog.querySelector('b')).toBeNull()
  })

  it('shows the latest message when the dialog is already open', () => {
    showNotice('Premier')
    showNotice('Second')

    expect(document.getElementById('noticeMessage').textContent).toBe('Second')
  })
})
