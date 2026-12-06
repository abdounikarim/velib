// Single entry point of the map page.
import { mount } from 'svelte'
import App from './App.svelte'
import { startErrorTracking } from './app/error-tracking.ts'

startErrorTracking()
mount(App, { target: document.body })
