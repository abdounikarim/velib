/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY: string
  /** Optional: Google's DEMO_MAP_ID when empty. */
  readonly VITE_GOOGLE_MAPS_MAP_ID?: string
  /** Optional: 'gbfs' (default, no key) or 'jcdecaux'. */
  readonly VITE_STATION_SOURCE?: string
  /** Only for VITE_STATION_SOURCE=jcdecaux. */
  readonly VITE_JCDECAUX_API_KEY?: string
}
