<script lang="ts">
  import Icon from './Icon.svelte'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { timeLabel } from '../app/station.ts'
  import { ui } from '../app/ui.svelte.ts'
  import { VelibOpenData } from '../app/VelibOpenData.ts'

  // Offline, the service worker serves the last stations it kept.
  let online = $state(navigator.onLine)
  let refreshing = $state(false)

  async function refresh() {
    if (refreshing) return
    refreshing = true
    try {
      await VelibOpenData.refresh()
    } finally {
      refreshing = false
    }
  }
</script>

<svelte:window ononline={() => (online = true)} onoffline={() => (online = false)} />

<div
  id="dataLoading"
  class="col-span-12 px-3 text-center"
  role="status"
  hidden={ui.status !== 'loading'}
>
  <p>{tr('data.loading')}</p>
  <progress class="w-full" aria-label={tr('data.loading')}></progress>
</div>
<div
  id="dataUpdated"
  class="col-span-12 flex items-center justify-end gap-2 px-3 text-sm"
  hidden={ui.status !== 'ready' || ui.lastUpdate === null}
>
  <p role="status">
    {tr('data.updated', { time: ui.lastUpdate === null ? '' : timeLabel(ui.lastUpdate) })}
  </p>
  <button
    id="refreshStations"
    class="button button-secondary"
    type="button"
    aria-disabled={refreshing ? 'true' : undefined}
    onclick={refresh}
  >
    <Icon name="refresh" />
    <span>{tr('data.refresh')}</span>
  </button>
</div>
<div
  id="dataOffline"
  class="col-span-12 mx-3 my-2 rounded-sm bg-amber-100 p-6 text-center shadow"
  role="status"
  hidden={online}
>
  <p>{tr('data.offline')}</p>
</div>
<div
  id="dataStale"
  class="col-span-12 mx-3 my-2 rounded-sm bg-amber-100 p-6 text-center shadow"
  role="status"
  hidden={!ui.stale}
>
  <p>{tr('data.stale', { time: ui.lastUpdate === null ? '' : timeLabel(ui.lastUpdate) })}</p>
</div>
<div
  id="dataError"
  class="col-span-12 mx-3 my-2 rounded-sm bg-red-100 p-6 text-center shadow"
  role="alert"
  hidden={ui.status !== 'error'}
>
  <p>{tr('data.error')}</p>
  <button class="button button-danger" type="button" onclick={() => VelibOpenData.getData()}>
    {tr('data.retry')}
  </button>
</div>
