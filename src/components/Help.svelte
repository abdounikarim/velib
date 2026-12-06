<script lang="ts">
  import { onMount } from 'svelte'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import type { MessageKey } from '../app/i18n/index.ts'

  // A short help, folded so that the map shows straight away. The Help link
  // in the menu (#help) unfolds it.
  let open = $state(false)

  const steps: MessageKey[] = ['help.step1', 'help.step2', 'help.step3', 'help.step4']
  const legend: { state: string; label: MessageKey }[] = [
    { state: 'green', label: 'help.green' },
    { state: 'blue', label: 'help.blue' },
    { state: 'red', label: 'help.red' },
    { state: 'reserved', label: 'help.reserved' },
  ]

  onMount(() => {
    const openOnHash = () => {
      if (location.hash === '#help') open = true
    }
    openOnHash()
    window.addEventListener('hashchange', openOnHash)
    return () => window.removeEventListener('hashchange', openOnHash)
  })
</script>

<details id="help" class="help page-container mb-5" bind:open>
  <summary>{tr('help.title')}</summary>
  <ol>
    {#each steps as step (step)}
      <li>{tr(step)}</li>
    {/each}
  </ol>
  <p class="help-legend-title">{tr('help.legend')}</p>
  <ul class="help-legend">
    {#each legend as item (item.state)}
      <li>
        <span class="help-pin"><span class="station-pin" data-state={item.state}></span></span>
        {tr(item.label)}
      </li>
    {/each}
  </ul>
</details>
