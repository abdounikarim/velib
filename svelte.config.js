import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

/** @type {import('svelte/compiler').Config} */
export default {
  // TypeScript in <script lang="ts">.
  preprocess: vitePreprocess(),
}
