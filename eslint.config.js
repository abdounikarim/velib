import js from '@eslint/js'
import globals from 'globals'

// The app objects that the classic scripts in public/js share as globals.
const appGlobals = Object.fromEntries(
  [
    'VelibCanvas',
    'VelibInfo',
    'VelibMap',
    'VelibMarker',
    'VelibMarkerCluster',
    'VelibOpenData',
    'VelibReservation',
  ].map((name) => [name, 'writable']),
)

export default [
  { ignores: ['dist/', 'coverage/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  {
    files: ['public/js/**/*.js'],
    languageOptions: {
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...globals.jquery,
        ...appGlobals,
        google: 'readonly',
        markerClusterer: 'readonly',
      },
    },
    rules: {
      // Each file defines one of the shared globals above.
      'no-redeclare': ['error', { builtinGlobals: false }],
      'no-unused-vars': ['error', { vars: 'local' }],
    },
  },
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.config.js', 'tests/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
]
