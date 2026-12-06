<script lang="ts">
  import Icon from './Icon.svelte'
  import { fade } from 'svelte/transition'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { duration, isNarrowScreen, reducedMotion } from '../app/motion.ts'
  import { confirmReservation } from '../app/reservation.ts'
  import { scrollToElement } from '../app/dom.ts'
  import { showNotice } from '../app/notice.ts'
  import { stationView } from '../app/station-list.ts'
  import type { StationMarker } from '../app/types.ts'
  import { ui } from '../app/ui.svelte.ts'
  import Signature from './Signature.svelte'

  let { marker }: { marker: StationMarker } = $props()
  let signature: Signature

  function confirm() {
    if (!signature.isSigned()) {
      showNotice(tr('notice.sign'))
      return
    }
    confirmReservation(marker)
  }

  // On phones, the block opens in the station sheet: bring it into view there.
  function scrollIntoViewOnNarrowScreen(element: HTMLElement) {
    if (isNarrowScreen()) {
      element.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' })
    }
  }

  // On phones, the sheet closes to show the map; elsewhere, the page scrolls to it.
  function backToMap() {
    if (isNarrowScreen()) ui.close()
    scrollToElement(stationView())
  }
</script>

<div
  id="reservation"
  class="col-span-12 bg-station-green md:col-span-6 lg:col-span-4 xl:col-span-3"
  in:fade={{ duration: duration(2000) }}
  out:fade={{ duration: duration(800) }}
  {@attach scrollIntoViewOnNarrowScreen}
>
  <h4>{tr('reservation.title')}</h4>
  <p id="simulationNotice" class="simulation-notice">
    <strong>{tr('reservation.simulatedTitle')}</strong>
    {tr('reservation.simulated')}
  </p>
  <p>{tr('reservation.at')} <br />{marker.name}</p>
  <div id="divCanvas">
    <Signature bind:this={signature} />
    <div id="blockSubmit">
      <button class="button" id="valider" type="button" onclick={confirm}>
        <span>{tr('button.confirm')}</span>
        <Icon name="check_circle" />
      </button>
    </div>
    <br />
    <div id="blockCancel">
      <button
        id="deleteCanvas"
        class="button button-danger"
        type="button"
        onclick={() => signature.clear()}
      >
        <span>{tr('button.clear')}</span>
        <Icon name="cancel" />
      </button>
    </div>
    <br />
    <div id="backToMap2">
      <button class="button button-secondary" id="btnback2" type="button" onclick={backToMap}>
        <span>{tr('button.back')}</span>
        <Icon name="map" />
      </button>
    </div>
  </div>
</div>
