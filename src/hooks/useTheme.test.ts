import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useTheme } from './useTheme'

describe('useTheme', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark')
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('does not apply the theme while preferences are loading', () => {
    renderHook(() => useTheme({ theme: 'dark', isLoading: true }))

    expect(document.documentElement).not.toHaveClass('dark')
  })
  it('removes the dark class when light theme is selected', () => {
    document.documentElement.classList.add('dark')

    renderHook(() => useTheme({ theme: 'light', isLoading: false }))

    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('adds the dark class when dark theme is selected', () => {
    renderHook(() => useTheme({ theme: 'dark', isLoading: false }))

    expect(document.documentElement).toHaveClass('dark')
  })

  it('applies dark theme when the system prefers dark mode', () => {
    const mediaQuery = {
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList

    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mediaQuery))

    renderHook(() => useTheme({ theme: 'system', isLoading: false }))

    expect(document.documentElement).toHaveClass('dark')
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)')
  })

  it('updates the theme when the system preference changes', () => {
    let changeHandler: ((event: MediaQueryListEvent) => void) | undefined

    const mediaQuery = {
      matches: false,
      addEventListener: vi.fn((_event: string, handler: (event: MediaQueryListEvent) => void) => {
        changeHandler = handler
      }),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList

    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mediaQuery))

    renderHook(() => useTheme({ theme: 'system', isLoading: false }))

    expect(document.documentElement).not.toHaveClass('dark')

    act(() => {
      changeHandler?.({ matches: true } as MediaQueryListEvent)
    })

    expect(document.documentElement).toHaveClass('dark')

    act(() => {
      changeHandler?.({ matches: false } as MediaQueryListEvent)
    })

    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('removes the system theme listener when switching to another theme', () => {
    const removeEventListener = vi.fn()

    const mediaQuery = {
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener,
    } as unknown as MediaQueryList

    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mediaQuery))

    const { rerender } = renderHook(
      ({ theme }: { theme: 'system' | 'light' }) => useTheme({ theme, isLoading: false }),
      {
        initialProps: { theme: 'system' as 'system' | 'light' },
      },
    )

    expect(mediaQuery.addEventListener).toHaveBeenCalledOnce()

    rerender({ theme: 'light' })

    expect(removeEventListener).toHaveBeenCalledOnce()
    expect(removeEventListener).toHaveBeenCalledWith('change', expect.any(Function))
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
