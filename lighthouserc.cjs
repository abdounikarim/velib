// Lighthouse CI (.github/workflows/lighthouse.yml): audits a Vercel preview.
// LHCI_URL is the deployment; the bypass header gets through Vercel's
// deployment protection, if it is on.
const url = (process.env.LHCI_URL ?? 'http://localhost:4173').replace(/\/$/, '')
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

module.exports = {
  ci: {
    collect: {
      url: [`${url}/`, `${url}/mentions.html`],
      numberOfRuns: 3,
      settings: {
        extraHeaders: JSON.stringify(bypass ? { 'x-vercel-protection-bypass': bypass } : {}),
      },
    },
    assert: {
      assertions: {
        // Shared runners make speed vary: a warning, not a failure.
        'categories:performance': ['warn', { minScore: 0.8 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        // Previews are kept out of search engines on purpose (robots.txt).
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: { target: 'temporary-public-storage' },
  },
}
