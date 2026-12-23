import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_PREFERENCES } from '../domain/preferences/preferences.constants'
import type { Preferences } from '../domain/preferences/preferences.types'
import { usePreferences } from './usePreferences'

const repositoryMocks = vi.hoisted(() => ({
  get: vi.fn(),
  save: vi.fn(),
}))

vi.mock(
  '../services/storage/repositories/preferences/preferences.local-storage.repository',
  () => ({
    LocalStoragePreferencesRepository: class {
      get = repositoryMocks.get
      save = repositoryMocks.save
    },
  }),
)

const storedPreferences: Preferences = {
  theme: 'dark',
}

describe('usePreferences', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    repositoryMocks.get.mockResolvedValue(null)
    repositoryMocks.save.mockResolvedValue(undefined)
  })

  it('starts in a loading state', () => {
    const { result } = renderHook(() => usePreferences())

    expect(result.current.isLoading).toBe(true)
  })

  it('uses default preferences when nothing is stored', async () => {
    const { result } = renderHook(() => usePreferences())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.preferences).toEqual(DEFAULT_PREFERENCES)
    expect(result.current.warning).toBeNull()
  })

  it('loads stored preferences', async () => {
    repositoryMocks.get.mockResolvedValue(storedPreferences)

    const { result } = renderHook(() => usePreferences())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.preferences).toEqual(storedPreferences)
    expect(result.current.warning).toBeNull()
  })

  it('uses default preferences and shows a warning when loading fails', async () => {
    repositoryMocks.get.mockRejectedValue(new Error('Storage read failed'))

    const { result } = renderHook(() => usePreferences())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.preferences).toEqual(DEFAULT_PREFERENCES)
    expect(result.current.warning).toBeTruthy()
    expect(repositoryMocks.save).not.toHaveBeenCalled()
  })

  it('saves a theme preference and updates state after success', async () => {
    const { result } = renderHook(() => usePreferences())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    let saveResult: boolean | undefined

    await act(async () => {
      saveResult = await result.current.saveThemePreference('dark')
    })

    expect(saveResult).toBe(true)
    expect(repositoryMocks.save).toHaveBeenCalledWith({
      theme: 'dark',
    })
    expect(result.current.preferences).toEqual({
      theme: 'dark',
    })
    expect(result.current.warning).toBeNull()
  })

  it('keeps the previous preference when saving fails', async () => {
    repositoryMocks.get.mockResolvedValue(storedPreferences)
    repositoryMocks.save.mockRejectedValue(new Error('Storage write failed'))

    const { result } = renderHook(() => usePreferences())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    let saveResult: boolean | undefined

    await act(async () => {
      saveResult = await result.current.saveThemePreference('light')
    })

    expect(saveResult).toBe(false)
    expect(result.current.preferences).toEqual(storedPreferences)
    expect(result.current.warning).toBeTruthy()
  })

  it('clears a previous warning after a successful save', async () => {
    repositoryMocks.get.mockRejectedValueOnce(new Error('Storage read failed'))

    const { result } = renderHook(() => usePreferences())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.warning).toBeTruthy()

    await act(async () => {
      await result.current.saveThemePreference('dark')
    })

    expect(result.current.preferences.theme).toBe('dark')
    expect(result.current.warning).toBeNull()
  })
})
