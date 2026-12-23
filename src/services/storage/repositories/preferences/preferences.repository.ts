import type { Preferences } from '../../../../domain/preferences/preferences.types'

export interface PreferencesRepository {
  get(): Promise<Preferences | null>
  save(preferences: Preferences): Promise<void>
}
