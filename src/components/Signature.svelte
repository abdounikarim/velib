<script lang="ts">
  import SignaturePad from 'signature_pad'
  import { onMount } from 'svelte'
  import { tr } from '../app/i18n/reactive.svelte.ts'

  // Drawing with a mouse, a finger or a pen, by signature_pad. Typing a name
  // signs too: drawing is not possible for everyone (WCAG 2.5.7).
  let canvas: HTMLCanvasElement
  let pad: SignaturePad | undefined
  let name = $state('')

  onMount(() => {
    // signature_pad draws in CSS pixels: give the canvas as many pixels as it
    // shows, times the screen's density, so that strokes stay under the pointer.
    const ratio = Math.max(window.devicePixelRatio || 1, 1)
    const { width, height } = canvas.getBoundingClientRect()
    canvas.width = width * ratio
    canvas.height = height * ratio
    canvas.getContext('2d')?.scale(ratio, ratio)
    pad = new SignaturePad(canvas, { penColor: 'black', minWidth: 2, maxWidth: 4 })
    return () => pad?.off()
  })

  /** Whether users drew or typed a signature. */
  export function isSigned(): boolean {
    return name.trim() !== '' || (pad !== undefined && !pad.isEmpty())
  }

  export function clear() {
    pad?.clear()
    name = ''
  }
</script>

<!-- Screen readers announce the canvas as an image with this name: it has no other role. -->
<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
<canvas
  id="canvas"
  height="290"
  width="300"
  role="img"
  aria-label={tr('signature.label')}
  bind:this={canvas}
></canvas>
<p class="signature-typed">
  <label for="signatureName">{tr('signature.typed')}</label>
  <input id="signatureName" type="text" autocomplete="name" bind:value={name} />
</p>
