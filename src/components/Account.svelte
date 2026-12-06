<script lang="ts">
  import { auth } from '../app/auth.svelte.ts'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import Icon from './Icon.svelte'

  // The account button in the bar, and its dialog: sign in with a link sent
  // by email, or see who is signed in.
  let dialog: HTMLDialogElement
  let email = $state('')
  let busy = $state(false)
  let sentTo = $state<string | null>(null)
  let failed = $state(false)

  async function send(event: SubmitEvent) {
    event.preventDefault()
    busy = true
    failed = false
    try {
      await auth.sendLink(email.trim())
      sentTo = email.trim()
    } catch (error) {
      console.error(error)
      failed = true
    } finally {
      busy = false
    }
  }
</script>

<button
  id="accountButton"
  type="button"
  class="account-button"
  aria-haspopup="dialog"
  aria-label={tr('account.open')}
  onclick={() => dialog.showModal()}
>
  <Icon name="account_circle" />
</button>

<dialog id="accountDialog" class="account-dialog" aria-labelledby="accountTitle" bind:this={dialog}>
  <div class="flex items-start justify-between gap-2">
    <h2 id="accountTitle">{tr('account.title')}</h2>
    <button
      type="button"
      class="side-menu-close"
      aria-label={tr('account.close')}
      onclick={() => dialog.close()}
    >
      <Icon name="close" />
    </button>
  </div>

  {#if auth.user}
    <p id="accountSignedIn">{tr('account.signedIn', { email: auth.user.email })}</p>
    <button class="button button-secondary" type="button" onclick={() => auth.signOut()}>
      {tr('account.signOut')}
    </button>
  {:else}
    <p>{tr('account.intro')}</p>
    <form onsubmit={send}>
      <label for="accountEmail">{tr('account.email')}</label>
      <input
        id="accountEmail"
        class="station-search"
        type="email"
        autocomplete="email"
        required
        bind:value={email}
      />
      <button class="button" type="submit" disabled={busy}>{tr('account.send')}</button>
    </form>
    <div aria-live="polite">
      {#if sentTo}
        <p id="accountSent">{tr('account.sent', { email: sentTo })}</p>
      {:else if failed}
        <p>{tr('account.error')}</p>
      {/if}
    </div>
  {/if}
</dialog>
