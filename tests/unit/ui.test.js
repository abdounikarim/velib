import { describe, it, expect } from 'vitest'
import { ui } from '../../src/app/ui.svelte.ts'

const marker = (id, extra = {}) => ({ id, name: `Station ${id}`, available_bikes: 3, ...extra })

describe('ui', () => {
  it('opens a station with its reservation block closed', () => {
    ui.show([marker('#1'), marker('#2')])
    ui.booking = true

    ui.select(ui.markers[1])

    expect(ui.selected).toMatchObject({ id: '#2' })
    expect(ui.booking).toBe(false)
  })

  it('gives the open station a fresh copy, with the data of the last refresh', () => {
    const station = marker('#1')
    ui.show([station])
    ui.select(station)
    const before = ui.selected

    station.available_bikes = 0
    ui.show([station])

    expect(ui.selected).not.toBe(before)
    expect(ui.selected.available_bikes).toBe(0)
  })

  it('knows which station is reserved', () => {
    ui.reservation = { station: 'Station #1', startedAt: 1 }
    expect(ui.isReserved('Station #1')).toBe(true)
    expect(ui.isReserved('Station #2')).toBe(false)
    ui.reservation = null
  })
})
