// Single entry point of the map page.
import { mount } from 'svelte'
import App from './App.svelte'
import { start } from './app/index.ts'

// App renders the page, then the modules in app/ bring it to life.
mount(App, { target: document.body })
start()
