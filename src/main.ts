// Single entry point of the map page.
import { mount } from 'svelte'
import App from './App.svelte'
import { startAnalytics } from './app/analytics.ts'
import { startErrorTracking } from './app/error-tracking.ts'
import { auth } from './app/auth.svelte.ts'

startErrorTracking()
startAnalytics()
// Accounts load once the map is on its way.
auth.init().catch((error: unknown) => console.error(error))
mount(App, { target: document.body })
