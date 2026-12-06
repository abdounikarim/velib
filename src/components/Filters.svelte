<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { ui } from '../app/ui.svelte.ts'
</script>

<fieldset class="col-span-12 mb-2 flex flex-wrap gap-x-4 px-3">
  <legend>{tr('filters.legend')}</legend>
  <label>
    <input id="filterBikes" type="checkbox" bind:checked={ui.filters.bikes} />
    {tr('filters.bikes')}
  </label>
  <label>
    <input id="filterDocks" type="checkbox" bind:checked={ui.filters.docks} />
    {tr('filters.docks')}
  </label>
  <label>
    <input id="filterFavorites" type="checkbox" bind:checked={ui.filters.favorites} />
    {tr('filters.favorites')}
  </label>
</fieldset>
