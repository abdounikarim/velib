<script lang="ts">
  import Icon from './Icon.svelte'
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import LanguageSelect from './LanguageSelect.svelte'
  import Account from './Account.svelte'
  import { auth } from '../app/auth.svelte.ts'

  // The mobile menu: a button opens the links in a modal panel (B16).
  let menu: HTMLDialogElement
  let open = $state(false)

  function openMenu() {
    menu.showModal()
    open = true
  }

  function closeOnLinkOrBackdrop(event: MouseEvent) {
    // A link was followed, or the backdrop around the panel was clicked.
    if (event.target === menu || (event.target as Element).closest('a')) menu.close()
  }
</script>

{#snippet links()}
  <li>
    <a href="#map">
      <Icon name="map" />
      <span>{tr('nav.map')}</span>
    </a>
  </li>
  <li>
    <a href="#help">
      <Icon name="help" />
      <span>{tr('nav.help')}</span>
    </a>
  </li>
{/snippet}

<nav class="bg-brand">
  <div class="nav-wrapper page-container">
    <a id="logo-container" href="index.html" class="brand-logo">
      <Icon name="directions_bike" class="logoBike" /> Velib
    </a>
    <button
      id="menuButton"
      type="button"
      class="cursor-pointer px-2 text-white lg:hidden"
      aria-label={tr('nav.menu')}
      aria-controls="nav-mobile"
      aria-expanded={open ? 'true' : 'false'}
      onclick={openMenu}
    >
      <Icon name="menu" />
    </button>
    <ul class="ml-auto hidden lg:flex">
      {@render links()}
    </ul>
    <div class="ml-auto flex items-center gap-2 lg:ml-4">
      <LanguageSelect />
      {#if auth.enabled}
        <Account />
      {/if}
    </div>
  </div>
</nav>
<dialog
  id="nav-mobile"
  class="side-menu"
  aria-label={tr('nav.menu')}
  bind:this={menu}
  onclose={() => (open = false)}
  onclick={closeOnLinkOrBackdrop}
>
  <button
    id="menuClose"
    type="button"
    class="side-menu-close"
    aria-label={tr('nav.closeMenu')}
    onclick={() => menu.close()}
  >
    <Icon name="close" />
  </button>
  <ul>
    {@render links()}
  </ul>
</dialog>
