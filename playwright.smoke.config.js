import { defineConfig, devices } from '@playwright/test'

// Smoke tests: a few checks against a deployed site, real data included.
// SMOKE_URL is the site to check, for instance the pre-production URL.
const url = process.env.SMOKE_URL
if (!url) throw new Error('Set SMOKE_URL to the site to check')

// Vercel protects preview deployments: this secret lets the tests in.
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

export default defineConfig({
  testDir: './tests/smoke',
  retries: 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: url,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    extraHTTPHeaders: bypass
      ? { 'x-vercel-protection-bypass': bypass, 'x-vercel-set-bypass-cookie': 'true' }
      : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
