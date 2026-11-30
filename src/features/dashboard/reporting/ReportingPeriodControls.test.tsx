import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ReportingPeriodControls } from './ReportingPeriodControls'

const today = '2026-11-13'

describe('ReportingPeriodControls', () => {
  it('displays the month-to-date period', () => {
    render(
      <ReportingPeriodControls
        selection={{
          type: 'custom',
          startDate: '2026-11-01',
          endDate: today,
        }}
        today={today}
        onSelectionChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Month to date')).toBeInTheDocument()
    expect(screen.getByLabelText('Start date')).toHaveValue('2026-11-01')
    expect(screen.getByLabelText('End date')).toHaveValue(today)

    expect(screen.getByRole('button', { name: 'Previous month' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
  })

  it('navigates from the current month to the previous calendar month', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'custom',
          startDate: '2026-11-01',
          endDate: today,
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }))

    expect(onSelectionChange).toHaveBeenCalledWith({
      type: 'month',
      year: 2026,
      month: 10,
    })
  })

  it('navigates from the previous month to the current month-to-date', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'month',
          year: 2026,
          month: 10,
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }))

    expect(onSelectionChange).toHaveBeenCalledWith({
      type: 'custom',
      startDate: '2026-11-01',
      endDate: today,
    })
  })

  it('does not allow navigation into a future month', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'month',
          year: 2026,
          month: 11,
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
  })

  it('does not navigate between months for a custom date range', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'custom',
          startDate: '2026-11-03',
          endDate: '2026-11-10',
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
  })

  it('updates the selection when a valid custom start date is entered', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'custom',
          startDate: '2026-11-01',
          endDate: today,
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: '2026-11-03' },
    })

    expect(onSelectionChange).toHaveBeenCalledWith({
      type: 'custom',
      startDate: '2026-11-03',
      endDate: today,
    })
  })

  it('does not update the selection when the custom date range is invalid', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'custom',
          startDate: '2026-11-01',
          endDate: today,
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: '2026-11-20' },
    })

    expect(onSelectionChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('End date must be on or after start date.')
  })

  it('returns to the current month-to-date from a custom date range', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'custom',
          startDate: '2026-10-10',
          endDate: '2026-10-20',
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Return to current month' }))

    expect(onSelectionChange).toHaveBeenCalledWith({
      type: 'custom',
      startDate: '2026-11-01',
      endDate: today,
    })
  })

  it('returns to the current month-to-date from a historical month', () => {
    const onSelectionChange = vi.fn()

    render(
      <ReportingPeriodControls
        selection={{
          type: 'month',
          year: 2026,
          month: 9,
        }}
        today={today}
        onSelectionChange={onSelectionChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Return to current month' }))

    expect(onSelectionChange).toHaveBeenCalledWith({
      type: 'custom',
      startDate: '2026-11-01',
      endDate: today,
    })
  })
})
