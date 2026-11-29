import { describe, expect, it } from 'vitest'

import {
  getPreviousCalendarMonthPeriod,
  isValidReportingPeriod,
  isWholeCalendarMonth,
  getCalendarMonthPeriod,
  getNextCalendarMonthPeriod,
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

  it('returns null for January 0001', () => {
    expect(
      getPreviousCalendarMonthPeriod({
        startDate: '0001-01-01',
        endDate: '0001-01-31',
      }),
    ).toBeNull()
  })
})

describe('getCalendarMonthPeriod', () => {
  it('returns the complete calendar month', () => {
    expect(getCalendarMonthPeriod(2026, 11)).toEqual({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    })
  })

  it('handles February in a leap year', () => {
    expect(getCalendarMonthPeriod(2024, 2)).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    })
  })

  it('handles February in a non-leap year', () => {
    expect(getCalendarMonthPeriod(2026, 2)).toEqual({
      startDate: '2026-02-01',
      endDate: '2026-02-28',
    })
  })

  it('rejects invalid years', () => {
    expect(() => getCalendarMonthPeriod(0, 1)).toThrow(RangeError)
    expect(() => getCalendarMonthPeriod(10000, 1)).toThrow(RangeError)
    expect(() => getCalendarMonthPeriod(2026.5, 1)).toThrow(RangeError)
  })

  it('rejects invalid months', () => {
    expect(() => getCalendarMonthPeriod(2026, 0)).toThrow(RangeError)
    expect(() => getCalendarMonthPeriod(2026, 13)).toThrow(RangeError)
    expect(() => getCalendarMonthPeriod(2026, 1.5)).toThrow(RangeError)
  })
})

describe('getNextCalendarMonthPeriod', () => {
  it('returns the next month', () => {
    expect(
      getNextCalendarMonthPeriod({
        startDate: '2026-11-01',
        endDate: '2026-11-30',
      }),
    ).toEqual({
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    })
  })

  it('handles the December-to-January year transition', () => {
    expect(
      getNextCalendarMonthPeriod({
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      }),
    ).toEqual({
      startDate: '2027-01-01',
      endDate: '2027-01-31',
    })
  })

  it('returns null for a partial-month range', () => {
    expect(
      getNextCalendarMonthPeriod({
        startDate: '2026-11-10',
        endDate: '2026-11-20',
      }),
    ).toBeNull()
  })

  it('returns null for December 9999', () => {
    expect(
      getNextCalendarMonthPeriod({
        startDate: '9999-12-01',
        endDate: '9999-12-31',
      }),
    ).toBeNull()
  })
})
