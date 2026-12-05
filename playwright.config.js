import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Desktop browsers run every test except the mobile ones.
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile\.spec/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /mobile\.spec/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /mobile\.spec/ },
    // Phones run the mobile tests only.
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, testMatch: /mobile\.spec/ },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] }, testMatch: /mobile\.spec/ },
  ],
  // Tests run against the production build, as it will be deployed.
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    // Fake keys: every third-party service is stubbed in the tests.
    env: {
      VITE_GOOGLE_MAPS_API_KEY: 'test-google-maps-key',
      VITE_GOOGLE_MAPS_MAP_ID: 'test-map-id',
      VITE_JCDECAUX_API_KEY: 'test-jcdecaux-key',
    },
  },
})
