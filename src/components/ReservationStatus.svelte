<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { remainingTime } from '../app/station.ts'
  import { ui } from '../app/ui.svelte.ts'

  // The footer line: no reservation, the countdown, or expired.
  let now = $state(Date.now())

  $effect(() => {
    if (!ui.reservation) return
    now = Date.now()
    const timer = setInterval(() => (now = Date.now()), 1000)
    return () => clearInterval(timer)
  })

  const left = $derived(ui.reservation && remainingTime(ui.reservation.startedAt, now))
</script>

<p id="isReservation" class="text-white">
  {#if !ui.reservation}
    {tr('reservation.none')}
  {:else if left}
    {tr('reservation.running', {
      station: ui.reservation.station,
      minutes: left.minutes,
      seconds: left.seconds,
    })}
  {:else}
    {tr('reservation.expired')}
  {/if}
</p>
