<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import { ui } from '../app/ui.svelte.ts'

  // Opens while ui.notice holds a message: showNotice() in app/notice.ts.
  let dialog: HTMLDialogElement

  $effect(() => {
    if (ui.notice !== null && !dialog.open) dialog.showModal()
  })
</script>

<dialog
  id="notice"
  aria-labelledby="noticeMessage"
  bind:this={dialog}
  onclose={() => (ui.notice = null)}
>
  <p id="noticeMessage">{ui.notice}</p>
  <form method="dialog">
    <!-- In a dialog, autofocus puts the focus on its button. -->
    <!-- svelte-ignore a11y_autofocus -->
    <button class="button" type="submit" autofocus>{tr('notice.ok')}</button>
  </form>
</dialog>
