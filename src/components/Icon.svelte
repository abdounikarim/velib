<script lang="ts" module>
  // Material Design icons (Apache 2.0), bundled as SVG: no icon font to load
  // from Google, and the icon shows at once.
  import account_circle from '@material-design-icons/svg/filled/account_circle.svg?raw'
  import cancel from '@material-design-icons/svg/filled/cancel.svg?raw'
  import check_circle from '@material-design-icons/svg/filled/check_circle.svg?raw'
  import close from '@material-design-icons/svg/filled/close.svg?raw'
  import help from '@material-design-icons/svg/filled/help.svg?raw'
  import directions_bike from '@material-design-icons/svg/filled/directions_bike.svg?raw'
  import list from '@material-design-icons/svg/filled/list.svg?raw'
  import local_parking from '@material-design-icons/svg/filled/local_parking.svg?raw'
  import map from '@material-design-icons/svg/filled/map.svg?raw'
  import menu from '@material-design-icons/svg/filled/menu.svg?raw'
  import my_location from '@material-design-icons/svg/filled/my_location.svg?raw'
  import refresh from '@material-design-icons/svg/filled/refresh.svg?raw'
  import search from '@material-design-icons/svg/filled/search.svg?raw'
  import share from '@material-design-icons/svg/filled/share.svg?raw'
  import star from '@material-design-icons/svg/filled/star.svg?raw'
  import star_border from '@material-design-icons/svg/filled/star_border.svg?raw'

  const icons = {
    account_circle,
    cancel,
    check_circle,
    close,
    directions_bike,
    help,
    list,
    local_parking,
    map,
    menu,
    my_location,
    refresh,
    search,
    share,
    star,
    star_border,
  }

  /** The inner markup of an icon's SVG file. */
  function paths(svg: string): string {
    return svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  }

  export type IconName = keyof typeof icons
</script>

<script lang="ts">
  let { name, class: className = '' }: { name: IconName; class?: string } = $props()
</script>

<!-- Decorative: the text next to it, or its button's name, says what it means. -->
<svg class="icon {className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <!-- Trusted markup: the SVG files of the icon package, not user data. -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html paths(icons[name])}
</svg>
