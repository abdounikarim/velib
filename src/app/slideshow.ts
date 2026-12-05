import { onLanguageChange, t } from './i18n/index.ts'

/**
 * The slideshow: slides scroll and snap in a track, with previous and next
 * buttons and one button per slide. Previous and next wrap around.
 */
export function initSlideshow(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('.slideshow-track')
  const dots = root.querySelector<HTMLElement>('.slideshow-dots')
  if (!track || !dots) return
  const slides = Array.from(track.children) as HTMLElement[]

  const buttons = slides.map((_, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.addEventListener('click', () => goTo(index))
    dots.append(button)
    return button
  })

  function current(): number {
    const width = track!.clientWidth || 1
    return Math.min(slides.length - 1, Math.max(0, Math.round(track!.scrollLeft / width)))
  }

  function showCurrent(index: number) {
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === index)))
  }

  function goTo(index: number) {
    const target = (index + slides.length) % slides.length
    track!.scrollTo({ left: target * track!.clientWidth })
    showCurrent(target)
  }

  root.querySelector('.slideshow-prev')?.addEventListener('click', () => goTo(current() - 1))
  root.querySelector('.slideshow-next')?.addEventListener('click', () => goTo(current() + 1))
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') goTo(current() - 1)
    else if (event.key === 'ArrowRight') goTo(current() + 1)
    else return
    event.preventDefault()
  })
  // Swipes and scrolls move the slides too: keep the buttons in step.
  track.addEventListener('scroll', () => showCurrent(current()), { passive: true })
  // Labels in the current language, again whenever it changes.
  const label = () => {
    slides.forEach((slide, index) => {
      slide.setAttribute('aria-roledescription', t('slideshow.slide'))
      slide.setAttribute(
        'aria-label',
        t('slideshow.position', { n: index + 1, total: slides.length }),
      )
    })
    buttons.forEach((button, index) => {
      button.setAttribute('aria-label', t('slideshow.goTo', { n: index + 1 }))
    })
  }
  label()
  onLanguageChange(label)
  showCurrent(0)
}
