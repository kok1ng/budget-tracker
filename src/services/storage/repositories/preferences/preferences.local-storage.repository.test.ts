import { beforeEach, describe, expect, it, vi } from 'vitest'
import { parseJson, serializeJson } from '../../json.utils'
import { readStorageItem, writeStorageItem } from '../../local-storage/storage.utils'
import { StorageError } from '../../storage.types'
import { LocalStoragePreferencesRepository } from './preferences.local-storage.repository'
import type { Preferences } from '../../../../domain/preferences/preferences.types'

vi.mock('../../json.utils', () => ({
  parseJson: vi.fn(),
  serializeJson: vi.fn(),
}))

vi.mock('../../local-storage/storage.utils', () => ({
  readStorageItem: vi.fn(),
  writeStorageItem: vi.fn(),
}))

const testPreferences: Preferences = {
  theme: 'dark',
}

describe('LocalStoragePreferencesRepository', () => {
  let repository: LocalStoragePreferencesRepository

  beforeEach(() => {
    vi.clearAllMocks()
    repository = new LocalStoragePreferencesRepository()
  })

  it('returns null when no preferences are stored', async () => {
    vi.mocked(readStorageItem).mockReturnValue(null)

    await expect(repository.get()).resolves.toBeNull()

    expect(readStorageItem).toHaveBeenCalledWith('budget-tracker:preferences')
    expect(parseJson).not.toHaveBeenCalled()
  })

  it('returns stored preferences', async () => {
    vi.mocked(readStorageItem).mockReturnValue('stored-json')
    vi.mocked(parseJson).mockReturnValue({
      version: 1,
      data: testPreferences,
    })

    await expect(repository.get()).resolves.toEqual(testPreferences)
  })

  it('rejects invalid document data', async () => {
    vi.mocked(readStorageItem).mockReturnValue('stored-json')
    vi.mocked(parseJson).mockReturnValue({
      version: 1,
      data: { theme: 'invalid' },
    })

    await expect(repository.get()).rejects.toMatchObject({
      code: 'INVALID_STORAGE_DATA',
    })
  })

  it('rejects unsupported schema versions', async () => {
    vi.mocked(readStorageItem).mockReturnValue('stored-json')
    vi.mocked(parseJson).mockReturnValue({
      version: 2,
      data: testPreferences,
    })

    await expect(repository.get()).rejects.toMatchObject({
      code: 'UNSUPPORTED_SCHEMA_VERSION',
    })
  })

  it('rejects malformed document structures', async () => {
    vi.mocked(readStorageItem).mockReturnValue('stored-json')
    vi.mocked(parseJson).mockReturnValue([])

    await expect(repository.get()).rejects.toMatchObject({
      code: 'INVALID_STORAGE_DATA',
    })
  })

  it('saves preferences in a versioned document', async () => {
    const serializedDocument = '{"version":1,"data":{"theme":"dark"}}'

    vi.mocked(serializeJson).mockReturnValue(serializedDocument)

    await repository.save(testPreferences)

    expect(serializeJson).toHaveBeenCalledWith({
      version: 1,
      data: testPreferences,
    })

    expect(writeStorageItem).toHaveBeenCalledWith('budget-tracker:preferences', serializedDocument)
  })

  it('rejects invalid preferences before writing', async () => {
    const invalidPreferences = {
      theme: 'invalid',
    } as unknown as Preferences

    await expect(repository.save(invalidPreferences)).rejects.toBeInstanceOf(StorageError)

    expect(serializeJson).not.toHaveBeenCalled()
    expect(writeStorageItem).not.toHaveBeenCalled()
  })

  it('propagates storage errors when reading preferences', async () => {
    const storageError = new StorageError('STORAGE_UNAVAILABLE', 'Storage is unavailable.')

    vi.mocked(readStorageItem).mockImplementation(() => {
      throw storageError
    })

    await expect(repository.get()).rejects.toBe(storageError)
  })

  it('does not overwrite stored data when preferences are invalid', async () => {
    vi.mocked(readStorageItem).mockReturnValue('stored-json')
    vi.mocked(parseJson).mockReturnValue({
      version: 1,
      data: { theme: 'invalid' },
    })

    await expect(repository.get()).rejects.toMatchObject({
      code: 'INVALID_STORAGE_DATA',
    })

    expect(writeStorageItem).not.toHaveBeenCalled()
  })
})
