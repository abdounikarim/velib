// The app scripts in public/js are not modules yet: expose the clusterer
// under the same global name as the library's browser build.
import { MarkerClusterer } from '@googlemaps/markerclusterer'

window.markerClusterer = { MarkerClusterer }
