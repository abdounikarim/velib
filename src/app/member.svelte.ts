// The member area: what a signed-in user keeps with their account, in the
// Supabase tables of supabase/migrations/. Favorites and preferences sync both
// ways; signing out keeps the local copies.
import { auth, type AccountUser } from './auth.svelte.ts'
import { chooseCity, city } from './city.ts'
import { favorites } from './favorites.svelte.ts'
import { LANGUAGES, language, onLanguageChange, setLanguage, type Language } from './i18n/index.ts'
import { supabase } from './supabase.ts'

export interface PastReservation {
  station: string
  city: string
  started_at: string
}

class Member {
  reservations = $state<PastReservation[]>([])
  /** Set once the account is deleted, to say so. */
  deleted = $state(false)

  /** Hooks the account to the favorites, the language and the reservations. */
  start() {
    if (!auth.enabled) return
    auth.onChange((user) => {
      if (user) void this.signedIn(user).catch((error: unknown) => console.error(error))
      else this.reservations = []
    })
    favorites.onToggle((id, added) => {
      if (auth.user) void this.saveFavorite(auth.user, id, added).catch(console.error)
    })
    onLanguageChange(() => {
      if (auth.user) void this.savePreferences(auth.user).catch(console.error)
    })
  }

  private async signedIn(user: AccountUser) {
    await this.syncFavorites(user)
    await this.applyPreferences(user)
    await this.loadReservations()
  }

  /** Sends the local favorites up, then keeps the account's ones for this city. */
  private async syncFavorites(user: AccountUser) {
    const client = await supabase()
    const local = favorites.ids.map((station) => ({ user_id: user.id, city: city.id, station }))
    if (local.length > 0) {
      const { error } = await client
        .from('favorites')
        .upsert(local, { onConflict: 'user_id,city,station', ignoreDuplicates: true })
      if (error) throw error
    }
    const { data, error } = await client.from('favorites').select('station').eq('city', city.id)
    if (error) throw error
    favorites.replace([...new Set([...favorites.ids, ...data.map((row) => row.station)])])
  }

  private async saveFavorite(user: AccountUser, station: string, added: boolean) {
    const client = await supabase()
    const { error } = added
      ? await client
          .from('favorites')
          .upsert(
            { user_id: user.id, city: city.id, station },
            { onConflict: 'user_id,city,station', ignoreDuplicates: true },
          )
      : await client
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('city', city.id)
          .eq('station', station)
    if (error) throw error
  }

  /** Takes the account's language, and its city unless the address names one. */
  private async applyPreferences(user: AccountUser) {
    const client = await supabase()
    const { data, error } = await client.from('preferences').select('language, city')
    if (error) throw error
    const saved = data[0] as { language: string | null; city: string | null } | undefined
    if (saved?.language && saved.language in LANGUAGES && saved.language !== language()) {
      setLanguage(saved.language as Language)
    }
    const cityInAddress = new URLSearchParams(location.search).has('city')
    if (saved?.city && saved.city !== city.id && !cityInAddress) {
      chooseCity(saved.city)
      return
    }
    await this.savePreferences(user)
  }

  private async savePreferences(user: AccountUser) {
    const client = await supabase()
    const { error } = await client.from('preferences').upsert(
      {
        user_id: user.id,
        language: language(),
        city: city.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    if (error) throw error
  }

  private async loadReservations() {
    const client = await supabase()
    const { data, error } = await client
      .from('reservations')
      .select('station, city, started_at')
      .order('started_at', { ascending: false })
      .limit(10)
    if (error) throw error
    this.reservations = data
  }

  /** Keeps a (simulated) reservation in the account's history. */
  async recordReservation(station: string) {
    const user = auth.user
    if (!user) return
    const row = { user_id: user.id, city: city.id, station, started_at: new Date().toISOString() }
    this.reservations = [row, ...this.reservations].slice(0, 10)
    const client = await supabase()
    const { error } = await client.from('reservations').insert(row)
    if (error) throw error
  }

  /** Deletes the account and everything kept with it (api/account.js). */
  async deleteAccount(): Promise<void> {
    const token = await auth.token()
    const response = await fetch('/api/account', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token ?? ''}` },
    })
    if (!response.ok) throw new Error(`Account deletion failed: HTTP ${response.status}`)
    this.reservations = []
    this.deleted = true
    await auth.signOut()
  }
}

export const member = new Member()
