// User accounts, with Supabase Auth: users sign in with a link sent to their
// email address, without a password. Nothing happens when accounts are not
// set up (src/app/supabase.ts).
import { accountsEnabled, supabase } from './supabase.ts'

export interface AccountUser {
  id: string
  email: string
}

class Auth {
  readonly enabled = accountsEnabled
  user = $state<AccountUser | null>(null)
  /** Called with the user each time someone signs in, or with null on sign-out. */
  private listeners: ((user: AccountUser | null) => void)[] = []

  /** Restores the session, or finishes a sign-in from the emailed link. */
  async init() {
    if (!this.enabled) return
    const client = await supabase()
    client.auth.onAuthStateChange((_event, session) => {
      const next = session?.user ? { id: session.user.id, email: session.user.email ?? '' } : null
      if (next?.id === this.user?.id) return
      this.user = next
      for (const listener of this.listeners) listener(next)
    })
  }

  /** Runs each time the signed-in user changes. */
  onChange(listener: (user: AccountUser | null) => void) {
    this.listeners.push(listener)
  }

  /** Emails a sign-in link that brings users back to this page. */
  async sendLink(email: string): Promise<void> {
    const client = await supabase()
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: location.origin + location.pathname + location.search },
    })
    if (error) throw error
  }

  async signOut(): Promise<void> {
    const client = await supabase()
    await client.auth.signOut()
  }

  /** The current access token, for the site's own functions (api/account.js). */
  async token(): Promise<string | null> {
    const client = await supabase()
    const { data } = await client.auth.getSession()
    return data.session?.access_token ?? null
  }
}

export const auth = new Auth()
