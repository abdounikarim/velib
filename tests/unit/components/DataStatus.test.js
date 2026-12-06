import { render, screen } from '@testing-library/svelte'
import { flushSync } from 'svelte'
import { afterEach, describe, expect, it } from 'vitest'
import DataStatus from '../../../src/components/DataStatus.svelte'
import { ui } from '../../../src/app/ui.svelte.ts'

describe('DataStatus', () => {
  afterEach(() => {
    ui.status = 'loading'
    ui.stale = false
    ui.lastUpdate = null
  })

  it('says that the stations are loading', () => {
    ui.status = 'loading'
    render(DataStatus)

    expect(document.getElementById('dataLoading')).not.toHaveAttribute('hidden')
    expect(document.getElementById('dataError')).toHaveAttribute('hidden')
  })

  it('offers to try again when the stations could not load', () => {
    ui.status = 'error'
    render(DataStatus)

    expect(screen.getByRole('alert')).toHaveTextContent('Impossible de charger les stations')
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('shows when the stations were updated, then warns when they are out of date', () => {
    ui.status = 'ready'
    ui.lastUpdate = new Date(2026, 11, 6, 9, 30).getTime()
    render(DataStatus)

    expect(document.getElementById('dataUpdated')).toHaveTextContent('mises à jour à 09:30')
    expect(document.getElementById('dataStale')).toHaveAttribute('hidden')

    ui.stale = true
    flushSync()
    expect(document.getElementById('dataStale')).not.toHaveAttribute('hidden')
  })
})
