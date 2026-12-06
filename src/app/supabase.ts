// The Supabase client, for user accounts (src/app/auth.svelte.ts). Set
// VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (the project's public key) on
// Vercel to turn accounts on; without them, the app has none and never loads
// Supabase.
import type { SupabaseClient } from '@supabase/supabase-js'

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Whether accounts are set up on this site. */
export const accountsEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

let client: Promise<SupabaseClient> | null = null

/** The client, loaded on first use only. */
export function supabase(): Promise<SupabaseClient> {
  if (!accountsEnabled) return Promise.reject(new Error('Accounts are not set up'))
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL as string, SUPABASE_ANON_KEY as string, {
      auth: {
        // The sign-in link comes back with ?code=, which this browser trades
        // for a session: the page's #hash stays free for station links.
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
      },
    }),
  )
  return client
}
