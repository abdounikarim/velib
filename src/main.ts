// Single entry point of the map page.
import { mount } from 'svelte'
import App from './App.svelte'
import { startAnalytics } from './app/analytics.ts'
import { startErrorTracking } from './app/error-tracking.ts'

startErrorTracking()
startAnalytics()
mount(App, { target: document.body })
