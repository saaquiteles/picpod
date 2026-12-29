export type Preferences = {
  sound: boolean
  mirror: boolean
  layout: 'strip' | 'grid'
}

const storageKey = 'picpod.preferences'
const defaults: Preferences = { sound: true, mirror: true, layout: 'strip' }

export function readPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    return {
      sound: typeof saved?.sound === 'boolean' ? saved.sound : defaults.sound,
      mirror: typeof saved?.mirror === 'boolean' ? saved.mirror : defaults.mirror,
      layout: saved?.layout === 'grid' ? 'grid' : defaults.layout,
    }
  } catch {
    return defaults
  }
}

export function preferencesReducer(current: Preferences, change: Partial<Preferences>): Preferences {
  return { ...current, ...change }
}

export function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences))
  } catch {
    // The booth still works with browser storage disabled.
  }
}
