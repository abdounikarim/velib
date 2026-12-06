import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Help from '../../../src/components/Help.svelte'

describe('Help', () => {
  it('is folded, and unfolds the steps and the pin colors', async () => {
    render(Help)
    const step = screen.getByText('Appuyez sur Réserver, signez, puis validez.')
    expect(step.closest('details')).not.toHaveAttribute('open')

    await userEvent.click(screen.getByText('Comment ça marche ?'))

    expect(step.closest('details')).toHaveAttribute('open')
    expect(screen.getByText('votre réservation')).toBeInTheDocument()
  })

  it('opens when the page is opened on #help', () => {
    history.replaceState(null, '', '#help')
    render(Help)
    expect(document.getElementById('help')).toHaveAttribute('open')
    history.replaceState(null, '', location.pathname)
  })
})
