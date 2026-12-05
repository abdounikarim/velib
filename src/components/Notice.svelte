<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  // showNotice() in app/notice.ts fills and opens this dialog.
</script>

<dialog id="notice" aria-labelledby="noticeMessage">
  <p id="noticeMessage"></p>
  <form method="dialog">
    <!-- In a dialog, autofocus puts the focus on its button. -->
    <!-- svelte-ignore a11y_autofocus -->
    <button class="button" type="submit" autofocus>{tr('notice.ok')}</button>
  </form>
</dialog>
