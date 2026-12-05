import { describe, it, expect } from 'vitest'
import { loadScript } from './support/load-script.js'

const VelibInfo = loadScript('VelibInfo.js', 'VelibInfo')

describe('VelibInfo.checkStatus', () => {
  it('translates an open station to "Ouverte"', () => {
    const marker = { status: 'OPEN' }
    expect(VelibInfo.checkStatus(marker)).toBe('Ouverte')
    expect(marker.status).toBe('Ouverte')
  })

  it('keeps "Ouverte" when the status was already translated', () => {
    expect(VelibInfo.checkStatus({ status: 'Ouverte' })).toBe('Ouverte')
  })

  it('translates any other status to "Fermée"', () => {
    expect(VelibInfo.checkStatus({ status: 'CLOSED' })).toBe('Fermée')
  })
})

describe('VelibInfo.checkBonus', () => {
  it('shows "Oui" for the "True" string', () => {
    expect(VelibInfo.checkBonus({ bonus: 'True' })).toBe('Oui')
  })

  it('shows "Non" when there is no bonus', () => {
    expect(VelibInfo.checkBonus({ bonus: false })).toBe('Non')
  })
})
