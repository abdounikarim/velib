// The app scripts in src/app are not modules yet: expose the clusterer
// under the same global name as the library's browser build.
import { MarkerClusterer } from '@googlemaps/markerclusterer'

window.markerClusterer = { MarkerClusterer }
