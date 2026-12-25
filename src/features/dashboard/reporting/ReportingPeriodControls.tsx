import { useState } from 'react'
import {
  getCalendarMonthPeriod,
  getNextCalendarMonthPeriod,
  getPreviousCalendarMonthPeriod,
  isValidReportingPeriod,
} from './reporting.periods'
import { getReportingPeriodFromSelection, type ReportingSelection } from './reporting.selection'

interface ReportingPeriodControlsProps {
  selection: ReportingSelection
  today: string
  onSelectionChange: (selection: ReportingSelection) => void
}

function getCurrentMonthToDate(today: string): Extract<ReportingSelection, { type: 'custom' }> {
  const [year, month] = today.split('-')
  const startDate = `${year}-${month}-01`

  return {
    type: 'custom',
    startDate,
    endDate: today,
  }
}

function isCurrentMonthToDate(selection: ReportingSelection, today: string): boolean {
  if (selection.type !== 'custom') {
    return false
  }

  const currentMonth = getCurrentMonthToDate(today)

  return (
    selection.startDate === currentMonth.startDate && selection.endDate === currentMonth.endDate
  )
}

function getMonthLabel(selection: ReportingSelection): string {
  if (selection.type !== 'month') {
    return 'Custom date range'
  }

  return new Date(selection.year, selection.month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

function getMonthSelection(period: { startDate: string; endDate: string }): ReportingSelection {
  const [year, month] = period.startDate.split('-')

  return {
    type: 'month',
    year: Number(year),
    month: Number(month),
  }
}

function getSelectionKey(selection: ReportingSelection): string {
  if (selection.type === 'month') {
    return `month:${selection.year}-${selection.month}`
  }

  return `custom:${selection.startDate}:${selection.endDate}`
}

export function ReportingPeriodControls({
  selection,
  today,
  onSelectionChange,
}: ReportingPeriodControlsProps) {
  const selectedPeriod = getReportingPeriodFromSelection(selection)
  const selectionKey = getSelectionKey(selection)

  const [draft, setDraft] = useState(() => ({
    selectionKey,
    startDate: selectedPeriod.startDate,
    endDate: selectedPeriod.endDate,
  }))

  const startDate = draft.selectionKey === selectionKey ? draft.startDate : selectedPeriod.startDate

  const endDate = draft.selectionKey === selectionKey ? draft.endDate : selectedPeriod.endDate

  const currentMonthToDate = isCurrentMonthToDate(selection, today)
  const canNavigateMonths = selection.type === 'month' || currentMonthToDate

  const [todayYear, todayMonth] = today.split('-').map(Number)
  const currentMonthStart = `${todayYear}-${String(todayMonth).padStart(2, '0')}-01`

  const navigationPeriod = currentMonthToDate
    ? getCalendarMonthPeriod(todayYear, todayMonth)
    : selection.type === 'month'
      ? getCalendarMonthPeriod(selection.year, selection.month)
      : null

  const previousPeriod = navigationPeriod ? getPreviousCalendarMonthPeriod(navigationPeriod) : null

  const nextPeriod = navigationPeriod ? getNextCalendarMonthPeriod(navigationPeriod) : null

  const canGoNext =
    canNavigateMonths &&
    !currentMonthToDate &&
    nextPeriod !== null &&
    nextPeriod.startDate <= currentMonthStart

  function handlePreviousMonth() {
    if (!previousPeriod) {
      return
    }

    onSelectionChange(getMonthSelection(previousPeriod))
  }

  function handleNextMonth() {
    if (!nextPeriod || !canGoNext) {
      return
    }

    if (nextPeriod.startDate === currentMonthStart) {
      onSelectionChange(getCurrentMonthToDate(today))
      return
    }

    onSelectionChange(getMonthSelection(nextPeriod))
  }

  function handleStartDateChange(value: string) {
    setDraft({
      selectionKey,
      startDate: value,
      endDate,
    })

    if (value && endDate && isValidReportingPeriod({ startDate: value, endDate })) {
      onSelectionChange({
        type: 'custom',
        startDate: value,
        endDate,
      })
    }
  }

  function handleEndDateChange(value: string) {
    setDraft({
      selectionKey,
      startDate,
      endDate: value,
    })

    if (startDate && value && isValidReportingPeriod({ startDate, endDate: value })) {
      onSelectionChange({
        type: 'custom',
        startDate,
        endDate: value,
      })
    }
  }

  function handleReturnToCurrentMonth() {
    onSelectionChange(getCurrentMonthToDate(today))
  }

  const hasInvalidRange =
    Boolean(startDate && endDate) && !isValidReportingPeriod({ startDate, endDate })

  return (
    <section aria-label="Reporting period">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePreviousMonth}
            disabled={!canNavigateMonths || !previousPeriod}
            aria-label="Previous month"
            className="rounded border border-slate-300 px-3 py-2 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Previous
          </button>

          <p className="font-semibold">
            {currentMonthToDate ? 'Month to date' : getMonthLabel(selection)}
          </p>

          <button
            type="button"
            onClick={handleNextMonth}
            disabled={!canGoNext}
            aria-label="Next month"
            className="rounded border border-slate-300 px-3 py-2 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Next
          </button>

          {!currentMonthToDate && (
            <button
              type="button"
              onClick={handleReturnToCurrentMonth}
              className="text-sm text-slate-600 underline hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Return to current month
            </button>
          )}
        </div>

        <div className="w-full sm:w-auto">
          <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Custom range:
          </span>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label
                htmlFor="reporting-start-date"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Start date
              </label>
              <input
                id="reporting-start-date"
                type="date"
                value={startDate}
                max={today}
                onChange={(event) => handleStartDateChange(event.target.value)}
                className="w-full min-w-0 rounded border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="reporting-end-date"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                End date
              </label>
              <input
                id="reporting-end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                max={today}
                onChange={(event) => handleEndDateChange(event.target.value)}
                className="w-full min-w-0 rounded border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </div>

      {hasInvalidRange && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          End date must be on or after start date.
        </p>
      )}
    </section>
  )
}
