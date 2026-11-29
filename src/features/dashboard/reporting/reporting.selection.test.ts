import { describe, expect, it } from 'vitest'

import {
  getComparisonPeriodFromSelection,
  getReportingPeriodFromSelection,
  type ReportingSelection,
} from './reporting.selection'

describe('getReportingPeriodFromSelection', () => {
  it('converts a calendar month selection into a full month period', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 2026,
      month: 11,
    }

    expect(getReportingPeriodFromSelection(selection)).toEqual({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    })
  })

  it('handles February in a leap year', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 2024,
      month: 2,
    }

    expect(getReportingPeriodFromSelection(selection)).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    })
  })

  it('converts a custom date range', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-10',
      endDate: '2026-11-25',
    }

    expect(getReportingPeriodFromSelection(selection)).toEqual({
      startDate: '2026-11-10',
      endDate: '2026-11-25',
    })
  })

  it('allows a custom range that matches a whole calendar month', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    }

    expect(getReportingPeriodFromSelection(selection)).toEqual({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    })
  })

  it('throws for an invalid custom date', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-02-30',
      endDate: '2026-03-05',
    }

    expect(() => getReportingPeriodFromSelection(selection)).toThrow(RangeError)
  })

  it('throws when a custom range starts after it ends', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-25',
      endDate: '2026-11-10',
    }

    expect(() => getReportingPeriodFromSelection(selection)).toThrow(RangeError)
  })

  it('throws for an invalid calendar month selection', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 2026,
      month: 13,
    }

    expect(() => getReportingPeriodFromSelection(selection)).toThrow(RangeError)
  })
})

describe('getComparisonPeriodFromSelection', () => {
  it('returns the previous month for a calendar month selection', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 2026,
      month: 11,
    }

    expect(getComparisonPeriodFromSelection(selection)).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-31',
    })
  })

  it('returns the previous month for a custom range matching a calendar month', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    }

    expect(getComparisonPeriodFromSelection(selection)).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-31',
    })
  })

  it('returns null for an arbitrary custom date range', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-11-10',
      endDate: '2026-11-25',
    }

    expect(getComparisonPeriodFromSelection(selection)).toBeNull()
  })

  it('returns the previous year for a January selection', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 2026,
      month: 1,
    }

    expect(getComparisonPeriodFromSelection(selection)).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    })
  })

  it('returns null for January 0001', () => {
    const selection: ReportingSelection = {
      type: 'month',
      year: 1,
      month: 1,
    }

    expect(getComparisonPeriodFromSelection(selection)).toBeNull()
  })

  it('throws for an invalid custom selection', () => {
    const selection: ReportingSelection = {
      type: 'custom',
      startDate: '2026-02-30',
      endDate: '2026-03-05',
    }

    expect(() => getComparisonPeriodFromSelection(selection)).toThrow(RangeError)
  })
})
