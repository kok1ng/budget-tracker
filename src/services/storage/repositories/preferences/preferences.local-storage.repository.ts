import type { Preferences } from '../../../../domain/preferences/preferences.types'
import { parseJson, serializeJson } from '../../json.utils'
import { readStorageItem, writeStorageItem } from '../../local-storage/storage.utils'
import { StorageError } from '../../storage.types'
import type { PreferencesRepository } from './preferences.repository'

const PREFERENCES_STORAGE_KEY = 'budget-tracker:preferences'
const PREFERENCES_SCHEMA_VERSION = 1

interface PreferencesDocument {
  version: number
  data: Preferences
}

function isValidPreferences(value: unknown): value is Preferences {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  const preferences = value as Record<string, unknown>

  return (
    preferences.theme === 'light' || preferences.theme === 'dark' || preferences.theme === 'system'
  )
}

function validatePreferencesDocument(value: unknown): PreferencesDocument {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new StorageError('INVALID_STORAGE_DATA', 'Stored preferences must be a valid document.')
  }

  const document = value as Record<string, unknown>

  if (typeof document.version !== 'number' || !Number.isInteger(document.version)) {
    throw new StorageError(
      'INVALID_STORAGE_DATA',
      'Preferences document must contain a valid version number.',
    )
  }

  if (document.version !== PREFERENCES_SCHEMA_VERSION) {
    throw new StorageError(
      'UNSUPPORTED_SCHEMA_VERSION',
      `Preferences schema version ${document.version} is not supported.`,
    )
  }

  if (!isValidPreferences(document.data)) {
    throw new StorageError('INVALID_STORAGE_DATA', 'Stored preferences contain invalid values.')
  }

  return document as unknown as PreferencesDocument
}

export class LocalStoragePreferencesRepository implements PreferencesRepository {
  async get(): Promise<Preferences | null> {
    const storedValue = readStorageItem(PREFERENCES_STORAGE_KEY)

    if (storedValue === null) {
      return null
    }

    const parsedValue = parseJson(storedValue)
    const document = validatePreferencesDocument(parsedValue)

    return document.data
  }

  async save(preferences: Preferences): Promise<void> {
    if (!isValidPreferences(preferences)) {
      throw new StorageError('INVALID_STORAGE_DATA', 'Cannot save invalid preferences.')
    }

    const document: PreferencesDocument = {
      version: PREFERENCES_SCHEMA_VERSION,
      data: preferences,
    }

    writeStorageItem(PREFERENCES_STORAGE_KEY, serializeJson(document))
  }
}
