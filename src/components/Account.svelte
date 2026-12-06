<script lang="ts">
  import { auth } from '../app/auth.svelte.ts'
  import { city } from '../app/city.ts'
  import { favorites } from '../app/favorites.svelte.ts'
  import { locale } from '../app/i18n/index.ts'
  import { current, tr } from '../app/i18n/reactive.svelte.ts'
  import { member } from '../app/member.svelte.ts'
  import { ui } from '../app/ui.svelte.ts'
  import Icon from './Icon.svelte'

  // The account button in the bar, and its dialog: sign in with a link sent
  // by email, or see who is signed in.
  let dialog: HTMLDialogElement
  let email = $state('')
  let busy = $state(false)
  let sentTo = $state<string | null>(null)
  let failed = $state(false)

  // The member area: favorites of this city, reservations, account deletion.
  let confirming = $state(false)
  let deleting = $state(false)
  let deleteFailed = $state(false)

  const favoriteNames = $derived(
    favorites.ids.map((id) => ui.markers.find((marker) => marker.id === id)?.name ?? id),
  )

  function when(time: string): string {
    void current.language
    return new Date(time).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })
  }

  async function deleteAccount() {
    deleting = true
    deleteFailed = false
    try {
      await member.deleteAccount()
      confirming = false
    } catch (error) {
      console.error(error)
      deleteFailed = true
    } finally {
      deleting = false
    }
  }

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

    <h3>{tr('member.favorites', { city: city.name })}</h3>
    {#if favoriteNames.length > 0}
      <ul id="memberFavorites" class="member-list">
        {#each favoriteNames as name (name)}
          <li>{name}</li>
        {/each}
      </ul>
    {:else}
      <p>{tr('member.noFavorites')}</p>
    {/if}

    <h3>{tr('member.preferences')}</h3>
    <p>{tr('member.preferencesText')}</p>

    <h3>{tr('member.reservations')}</h3>
    {#if member.reservations.length > 0}
      <ul id="memberReservations" class="member-list">
        {#each member.reservations as reservation (reservation.started_at)}
          <li>{reservation.station} · {when(reservation.started_at)}</li>
        {/each}
      </ul>
    {:else}
      <p>{tr('member.noReservations')}</p>
    {/if}

    <h3>{tr('member.delete')}</h3>
    <p>{tr('member.deleteText')}</p>
    {#if confirming}
      <div class="flex flex-wrap gap-2">
        <button
          class="button button-danger"
          type="button"
          disabled={deleting}
          onclick={deleteAccount}
        >
          {tr('member.deleteConfirm')}
        </button>
        <button class="button button-secondary" type="button" onclick={() => (confirming = false)}>
          {tr('member.cancel')}
        </button>
      </div>
    {:else}
      <button class="button button-danger" type="button" onclick={() => (confirming = true)}>
        {tr('member.delete')}
      </button>
    {/if}
    <div aria-live="polite">
      {#if deleteFailed}
        <p>{tr('member.deleteError')}</p>
      {/if}
    </div>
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
      {#if member.deleted}
        <p id="accountDeleted">{tr('member.deleted')}</p>
      {:else if sentTo}
        <p id="accountSent">{tr('account.sent', { email: sentTo })}</p>
      {:else if failed}
        <p>{tr('account.error')}</p>
      {/if}
    </div>
  {/if}
</dialog>
