import { render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import StationPanel from '../../../src/components/StationPanel.svelte'
import { favorites } from '../../../src/app/favorites.svelte.ts'
import { ui } from '../../../src/app/ui.svelte.ts'

const station = (extra = {}) => ({
  id: '#10004',
  number: 10004,
  name: '10004 - OPERA',
  address: 'Place de la Comédie',
  position: { lat: 45.767, lng: 4.836 },
  available_bikes: 8,
  electric_bikes: 3,
  available_bike_stands: 8,
  bike_stands: 16,
  bonus: false,
  status: 'OPEN',
  bgcolor: 'green',
  pin: { setState() {}, setCount() {}, onClick() {} },
  ...extra,
})

describe('StationPanel', () => {
  afterEach(() => {
    ui.booking = false
    if (favorites.has('#10004')) favorites.toggle('#10004')
  })

  it('shows the station, with its electric and mechanical bikes', () => {
    render(StationPanel, { marker: station() })

    expect(screen.getByText('10004 - OPERA')).toBeInTheDocument()
    expect(document.getElementById('electric_bikes')).toHaveTextContent('3')
    expect(document.getElementById('mechanical_bikes')).toHaveTextContent('5')
  })

  it('leaves out the bike types when the feed does not give them', () => {
    render(StationPanel, { marker: station({ electric_bikes: null }) })

    expect(document.getElementById('electric_bikes')).toBeNull()
  })

  it('opens the reservation block from the Book button', async () => {
    render(StationPanel, { marker: station() })

    await userEvent.click(screen.getByRole('button', { name: /Réserver/ }))

    expect(ui.booking).toBe(true)
  })

  it('offers no booking at a closed station', () => {
    render(StationPanel, { marker: station({ status: 'CLOSED', bgcolor: 'red' }) })

    expect(screen.queryByRole('button', { name: /Réserver/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Fermée' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('adds the station to the favorites, and takes it out', async () => {
    render(StationPanel, { marker: station() })
    const star = screen.getByRole('button', { name: 'Station favorite' })

    await userEvent.click(star)
    expect(star).toHaveAttribute('aria-pressed', 'true')
    expect(favorites.has('#10004')).toBe(true)

    await userEvent.click(star)
    expect(star).toHaveAttribute('aria-pressed', 'false')
  })
})
