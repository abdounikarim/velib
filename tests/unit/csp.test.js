import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { CONTENT_SECURITY_POLICY } from '../../csp.config.js'

describe('Content Security Policy', () => {
  it('is the same on Vercel as in the preview server the tests use', () => {
    const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'))
    const sent = vercel.headers
      .flatMap((rule) => rule.headers)
      .find((header) => header.key === 'Content-Security-Policy')
    expect(sent?.value).toBe(CONTENT_SECURITY_POLICY)
  })

  it('allows no inline script or style', () => {
    expect(CONTENT_SECURITY_POLICY).not.toContain('unsafe-inline')
    expect(CONTENT_SECURITY_POLICY).not.toContain('unsafe-eval')
  })
})
