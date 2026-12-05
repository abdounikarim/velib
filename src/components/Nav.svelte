<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'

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
    <a href="#index-banner">
      <i aria-hidden="true" class="material-icons">slideshow</i>
      <span>{tr('nav.slideshow')}</span>
    </a>
  </li>
  <li>
    <a href="#map">
      <i aria-hidden="true" class="material-icons">map</i>
      <span>{tr('nav.map')}</span>
    </a>
  </li>
{/snippet}

<nav class="bg-brand">
  <div class="nav-wrapper page-container">
    <a id="logo-container" href="index.html" class="brand-logo">
      <i aria-hidden="true" class="material-icons logoBike">directions_bike</i> Velib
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
      <i aria-hidden="true" class="material-icons">menu</i>
    </button>
    <ul class="ml-auto hidden lg:flex">
      {@render links()}
    </ul>
    <div class="ml-auto flex items-center lg:ml-4">
      <label for="language" class="sr-only">{tr('nav.language')}</label>
      <select id="language" class="language-select"></select>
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
    <i aria-hidden="true" class="material-icons">close</i>
  </button>
  <ul>
    {@render links()}
  </ul>
</dialog>
