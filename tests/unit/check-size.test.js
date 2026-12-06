import { describe, expect, it } from 'vitest'
import { BUDGETS, overBudget } from '../../scripts/check-size.js'

describe('size budget', () => {
  it('passes under the budget, and names the kinds over it', () => {
    expect(overBudget({ js: 10 * 1024, css: 1024 })).toEqual([])
    expect(overBudget({ js: (BUDGETS.js + 1) * 1024, css: 1024 })).toEqual(['js'])
  })
})
