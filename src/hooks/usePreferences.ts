import { useEffect, useState } from 'react'

import { DEFAULT_PREFERENCES } from '../domain/preferences/preferences.constants'
import type { Preferences, ThemePreference } from '../domain/preferences/preferences.types'
import { LocalStoragePreferencesRepository } from '../services/storage/repositories/preferences/preferences.local-storage.repository'

const preferencesRepository = new LocalStoragePreferencesRepository()

export function usePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES)
  const [isLoading, setIsLoading] = useState(true)
  const [warning, setWarning] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true

    async function loadPreferences() {
      try {
        const storedPreferences = await preferencesRepository.get()

        if (isCurrent) {
          setPreferences(storedPreferences ?? DEFAULT_PREFERENCES)
        }
      } catch {
        if (isCurrent) {
          setPreferences(DEFAULT_PREFERENCES)
          setWarning(
            'Saved preferences could not be loaded. The system theme is being used, and stored data has not been changed.',
          )
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    void loadPreferences()

    return () => {
      isCurrent = false
    }
  }, [])

  async function saveThemePreference(theme: ThemePreference): Promise<boolean> {
    const updatedPreferences: Preferences = {
      ...preferences,
      theme,
    }

    try {
      await preferencesRepository.save(updatedPreferences)

      setPreferences(updatedPreferences)
      setWarning(null)

      return true
    } catch {
      setWarning('Your theme preference could not be saved. Your previous setting remains active.')

      return false
    }
  }

  return {
    preferences,
    isLoading,
    warning,
    saveThemePreference,
  }
}
