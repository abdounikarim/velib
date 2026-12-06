<script lang="ts">
  import { CITIES, chooseCity, city } from '../app/city.ts'
  import { tr } from '../app/i18n/reactive.svelte.ts'

  // The other bike-share cities run by JCDecaux: choosing one loads its map.
  const sorted = [...CITIES].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
</script>

<div class="col-span-12 mb-2 px-3">
  <label for="citySelect">{tr('city.label')}</label>
  <select
    id="citySelect"
    class="station-search"
    value={city.id}
    onchange={(event) => chooseCity(event.currentTarget.value)}
  >
    {#each sorted as option (option.id)}
      <option value={option.id}>{option.name} ({option.system})</option>
    {/each}
  </select>
</div>
