<script lang="ts">
  import { languageOptions, setLanguage, type Language } from '../app/i18n/index.ts'
  import { current, tr } from '../app/i18n/reactive.svelte.ts'
</script>

<label for="language" class="sr-only">{tr('nav.language')}</label>
<select
  id="language"
  class="language-select"
  value={current.language}
  onchange={(event) => setLanguage(event.currentTarget.value as Language)}
>
  {#each languageOptions() as option (option.code)}
    <option value={option.code} lang={option.code}>{option.label}</option>
  {/each}
</select>
