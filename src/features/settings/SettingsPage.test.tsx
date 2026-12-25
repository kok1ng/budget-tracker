import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Preferences } from '../../domain/preferences/preferences.types'

import SettingsPage from './SettingsPage'

function renderSettingsPage({
  preferences = { theme: 'system' },
  currency = 'USD',
  warning = null,
  onThemeChange = vi.fn(async () => true),
}: {
  preferences?: Preferences
  currency?: 'USD' | 'EUR' | null
  warning?: string | null
  onThemeChange?: (theme: 'light' | 'dark' | 'system') => Promise<boolean>
} = {}) {
  const handleThemeChange = onThemeChange

  render(
    <SettingsPage
      preferences={preferences}
      currency={currency}
      warning={warning}
      onThemeChange={handleThemeChange}
    />,
  )

  return { onThemeChange: handleThemeChange }
}

describe('SettingsPage', () => {
  it('displays all available theme options', () => {
    renderSettingsPage()

    expect(screen.getByRole('radio', { name: /Light/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Dark/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /System/ })).toBeInTheDocument()
  })

  it('selects the currently saved theme', () => {
    renderSettingsPage({
      preferences: { theme: 'dark' },
    })

    expect(screen.getByRole('radio', { name: /Dark/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /Light/ })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /System/ })).not.toBeChecked()
  })

  it('calls onThemeChange when another theme is selected', () => {
    const onThemeChange = vi.fn(async () => true)

    renderSettingsPage({ onThemeChange })

    fireEvent.click(screen.getByRole('radio', { name: /Dark/ }))

    expect(onThemeChange).toHaveBeenCalledWith('dark')
  })

  it('displays the established application currency', () => {
    renderSettingsPage({ currency: 'EUR' })

    expect(screen.getByText('EUR')).toBeInTheDocument()
    expect(screen.getByText(/first account established this currency/i)).toBeInTheDocument()
  })

  it('explains that the first account will establish currency when no account exists', () => {
    renderSettingsPage({ currency: null })

    expect(screen.getByText('Not established')).toBeInTheDocument()
    expect(
      screen.getByText(/currency will be established when you create your first account/i),
    ).toBeInTheDocument()
  })

  it('displays a preference warning accessibly', () => {
    renderSettingsPage({
      warning: 'Saved preferences could not be loaded.',
    })

    expect(screen.getByRole('status')).toHaveTextContent('Saved preferences could not be loaded.')
  })

  it('does not display a warning when there is no preference issue', () => {
    renderSettingsPage()

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
