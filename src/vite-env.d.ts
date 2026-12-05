/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set by the end-to-end tests only: exposes the map markers to them. */
  readonly VITE_E2E?: string
}
