/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set by the end-to-end tests only: exposes the map markers to them. */
  readonly VITE_E2E?: string
  /** Sentry project key, set on Vercel: errors are reported only when it is there. */
  readonly VITE_SENTRY_DSN?: string
  /** Supabase project address and public key: user accounts are on when both are set. */
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Set by Vercel when it builds: its system variables, with the prefix it adds for Vite. */
  readonly VITE_VERCEL_ENV?: string
  readonly VITE_VERCEL_GIT_COMMIT_SHA?: string
}
