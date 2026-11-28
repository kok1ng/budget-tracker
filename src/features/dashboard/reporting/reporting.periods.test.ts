import { describe, expect, it } from 'vitest'

import {
  getPreviousCalendarMonthPeriod,
  isValidReportingPeriod,
  isWholeCalendarMonth,
} from './reporting.periods'

describe('isValidReportingPeriod', () => {
  it('accepts a valid date range', () => {
    expect(
      isValidReportingPeriod({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      }),
    ).toBe(true)
  })

  it('rejects invalid calendar dates', () => {
    expect(
      isValidReportingPeriod({
        startDate: '2026-02-30',
        endDate: '2026-03-10',
      }),
    ).toBe(false)
  })

  it('rejects a start date after the end date', () => {
    expect(
      isValidReportingPeriod({
        startDate: '2026-11-20',
        endDate: '2026-11-10',
      }),
    ).toBe(false)
  })
})

describe('isWholeCalendarMonth', () => {
  it('recognizes a complete 30-day month', () => {
    expect(
      isWholeCalendarMonth({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      }),
    ).toBe(true)
  })

  it('recognizes February in a leap year', () => {
    expect(
      isWholeCalendarMonth({
        startDate: '2024-02-01',
        endDate: '2024-02-29',
      }),
    ).toBe(true)
  })

  it('rejects a partial month', () => {
    expect(
      isWholeCalendarMonth({
        startDate: '2026-11-10',
        endDate: '2026-11-20',
      }),
    ).toBe(false)
  })

  it('rejects a range spanning multiple months', () => {
    expect(
      isWholeCalendarMonth({
        startDate: '2026-10-01',
        endDate: '2026-11-30',
      }),
    ).toBe(false)
  })
})

describe('getPreviousCalendarMonthPeriod', () => {
  it('returns the previous month', () => {
    expect(
      getPreviousCalendarMonthPeriod({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      }),
    ).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-31',
    })
  })

  it('handles the January-to-December year transition', () => {
    expect(
      getPreviousCalendarMonthPeriod({
        startDate: '2026-01-01',
        endDate: '2026-01-31',
      }),
    ).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    })
  })

  it('handles February after a leap year', () => {
    expect(
      getPreviousCalendarMonthPeriod({
        startDate: '2024-03-01',
        endDate: '2024-03-31',
      }),
    ).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    })
  })

  it('returns null for a custom partial-month range', () => {
    expect(
      getPreviousCalendarMonthPeriod({
        startDate: '2026-11-10',
        endDate: '2026-11-20',
      }),
    ).toBeNull()
  })
})
