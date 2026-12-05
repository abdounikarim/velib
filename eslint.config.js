import js from '@eslint/js'
import globals from 'globals'

// The app objects that the scripts in src/app share as globals.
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
    files: ['src/app/**/*.js'],
    languageOptions: {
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
      // Modern syntax.
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
      'prefer-arrow-callback': 'error',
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
