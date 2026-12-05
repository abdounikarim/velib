import { describe, it, expect } from 'vitest'
import {
  bikesLeftAfterReservation,
  bonusLabel,
  markerIcon,
  remainingTime,
  RESERVATION_DURATION_MS,
  stationColor,
  statusLabel,
} from '../../src/app/station.ts'

describe('stationColor', () => {
  it.each([
    [{ status: 'OPEN', available_bikes: 3 }, 'green'],
    [{ status: 'OPEN', available_bikes: 0 }, 'blue'],
    [{ status: 'CLOSED', available_bikes: 3 }, 'red'],
    [{ status: 'CLOSED', available_bikes: 0 }, 'red'],
  ])('%o is %s', (station, color) => {
    expect(stationColor(station)).toBe(color)
  })
})

describe('markerIcon', () => {
  it('uses a light blue icon for the reserved station', () => {
    expect(markerIcon('reserved')).toBe('https://maps.google.com/mapfiles/ms/icons/ltblue-dot.png')
  })

  it('serves every icon over HTTPS', () => {
    for (const color of ['green', 'blue', 'red', 'reserved']) {
      expect(markerIcon(color)).toMatch(/^https:\/\//)
    }
  })
})

describe('bonusLabel and statusLabel', () => {
  it.each([
    [true, 'Oui'],
    ['Oui', 'Oui'],
    [false, 'Non'],
    ['Non', 'Non'],
  ])('bonus %o reads %s', (bonus, label) => {
    expect(bonusLabel(bonus)).toBe(label)
  })

  it.each([
    ['OPEN', 'Ouverte'],
    ['Ouverte', 'Ouverte'],
    ['CLOSED', 'Fermée'],
    ['Fermée', 'Fermée'],
  ])('status %s reads %s', (status, label) => {
    expect(statusLabel(status)).toBe(label)
  })
})

describe('remainingTime', () => {
  const start = Date.UTC(2026, 11, 5, 10, 0, 0)

  it('starts at 20 minutes', () => {
    expect(remainingTime(start, start)).toEqual({ minutes: 20, seconds: 0 })
  })

  it('counts down in minutes and seconds', () => {
    expect(remainingTime(start, start + 75_500)).toEqual({ minutes: 18, seconds: 44 })
  })

  it('reaches zero at the end, then expires', () => {
    expect(remainingTime(start, start + RESERVATION_DURATION_MS)).toEqual({
      minutes: 0,
      seconds: 0,
    })
    expect(remainingTime(start, start + RESERVATION_DURATION_MS + 1)).toBeNull()
  })
})

describe('bikesLeftAfterReservation', () => {
  it('takes one bike off, never going below zero', () => {
    expect(bikesLeftAfterReservation(5)).toBe(4)
    expect(bikesLeftAfterReservation(0)).toBe(0)
  })
})
