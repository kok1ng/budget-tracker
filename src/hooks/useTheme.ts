import { useEffect } from 'react'

import type { ThemePreference } from '../domain/preferences/preferences.types'

interface UseThemeOptions {
  theme: ThemePreference
  isLoading: boolean
}

export function useTheme({ theme, isLoading }: UseThemeOptions): void {
  useEffect(() => {
    if (isLoading) {
      return
    }

    const root = document.documentElement
    const mediaQuery = theme === 'system' ? window.matchMedia('(prefers-color-scheme: dark)') : null

    const isDark = theme === 'dark' || (theme === 'system' && mediaQuery?.matches === true)

    root.classList.toggle('dark', isDark)

    if (mediaQuery === null) {
      return
    }

    function handleSystemThemeChange(event: MediaQueryListEvent) {
      root.classList.toggle('dark', event.matches)
    }

    mediaQuery.addEventListener('change', handleSystemThemeChange)

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }
  }, [theme, isLoading])
}
