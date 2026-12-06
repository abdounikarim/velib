<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { ui } from '../app/ui.svelte.ts'
</script>

<div class="col-span-12 mb-2 flex gap-2 px-3" role="group" aria-label={tr('view.group')}>
  <button
    id="viewMap"
    class="button button-secondary"
    type="button"
    aria-pressed={ui.view === 'map' ? 'true' : 'false'}
    onclick={() => (ui.view = 'map')}
  >
    <i aria-hidden="true" class="material-icons">map</i>
    <span>{tr('view.map')}</span>
  </button>
  <button
    id="viewList"
    class="button button-secondary"
    type="button"
    aria-pressed={ui.view === 'list' ? 'true' : 'false'}
    onclick={() => (ui.view = 'list')}
  >
    <i aria-hidden="true" class="material-icons">list</i>
    <span>{tr('view.list')}</span>
  </button>
</div>
