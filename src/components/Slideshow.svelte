<script lang="ts">
  import { tr } from '../app/i18n/reactive.svelte.ts'
  import type { MessageKey } from '../app/i18n/index.ts'

  // The slideshow: slides scroll and snap in a track, with previous and next
  // buttons and one button per slide. Previous and next wrap around.
  const slides = [1, 2, 3, 4, 5, 6].map((n) => ({
    src: `images/slider/image${n}.png`,
    alt: `slideshow.alt${n}` as MessageKey,
  }))

  let track: HTMLElement
  let current = $state(0)

  /** The slide in view, from the scroll position: swipes move it too. */
  function onScroll() {
    const width = track.clientWidth || 1
    current = Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / width)))
  }

  function goTo(index: number) {
    const target = (index + slides.length) % slides.length
    track.scrollTo({ left: target * track.clientWidth })
    current = target
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') goTo(current - 1)
    else if (event.key === 'ArrowRight') goTo(current + 1)
    else return
    event.preventDefault()
  }
</script>

<section
  id="index-banner"
  class="slideshow col-span-12 px-3 md:col-span-4"
  aria-roledescription={tr('slideshow.roledescription')}
  aria-label={tr('slideshow.label')}
>
  <!-- A scrollable region must be reachable with the keyboard. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <ul
    class="slideshow-track"
    tabindex="0"
    aria-label={tr('slideshow.slides')}
    bind:this={track}
    onscroll={onScroll}
    onkeydown={onKeydown}
  >
    {#each slides as slide, index (slide.src)}
      <li
        class="slideshow-slide"
        aria-roledescription={tr('slideshow.slide')}
        aria-label={tr('slideshow.position', { n: index + 1, total: slides.length })}
        data-slide={index + 1}
      >
        <img src={slide.src} alt={tr(slide.alt)} />
      </li>
    {/each}
  </ul>
  <div class="slideshow-controls">
    <button
      type="button"
      class="slideshow-prev"
      aria-label={tr('slideshow.previous')}
      onclick={() => goTo(current - 1)}
    >
      <i aria-hidden="true" class="material-icons">chevron_left</i>
    </button>
    <div class="slideshow-dots">
      {#each slides as slide, index (slide.src)}
        <button
          type="button"
          aria-label={tr('slideshow.goTo', { n: index + 1 })}
          aria-current={index === current ? 'true' : 'false'}
          onclick={() => goTo(index)}
        ></button>
      {/each}
    </div>
    <button
      type="button"
      class="slideshow-next"
      aria-label={tr('slideshow.next')}
      onclick={() => goTo(current + 1)}
    >
      <i aria-hidden="true" class="material-icons">chevron_right</i>
    </button>
  </div>
</section>
