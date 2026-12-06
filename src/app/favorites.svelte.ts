// Favorite stations, kept in the browser (localStorage) by station id, one
// list per city: station numbers repeat from one city to the next.
import { city, isDefaultCity } from './city.ts'

const STORAGE_KEY = isDefaultCity() ? 'favorites' : `favorites:${city.id}`

function load(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
  } catch {
    // Storage may be unavailable, or hold something else: start empty.
    return []
  }
}

class Favorites {
  ids = $state<string[]>(load())

  has(id: string): boolean {
    return this.ids.includes(id)
  }

  /** Adds the station to the favorites, or takes it out. */
  toggle(id: string) {
    this.ids = this.has(id) ? this.ids.filter((other) => other !== id) : [...this.ids, id]
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids))
    } catch {
      // The favorites then only last for this page.
    }
  }
}

export const favorites = new Favorites()
