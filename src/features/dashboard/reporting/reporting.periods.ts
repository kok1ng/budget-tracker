export interface ReportingPeriod {
  startDate: string
  endDate: string
}

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isValidReportingPeriod(period: ReportingPeriod): boolean {
  return (
    isValidDateString(period.startDate) &&
    isValidDateString(period.endDate) &&
    period.startDate <= period.endDate
  )
}

export function isWholeCalendarMonth(period: ReportingPeriod): boolean {
  if (!isValidReportingPeriod(period)) {
    return false
  }

  const [year, month] = period.startDate.split('-').map(Number)
  const [endYear, endMonth, endDay] = period.endDate.split('-').map(Number)

  if (year !== endYear || month !== endMonth || period.startDate.slice(8) !== '01') {
    return false
  }

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]

  return endDay === daysInMonth
}

export function getPreviousCalendarMonthPeriod(period: ReportingPeriod): ReportingPeriod | null {
  if (!isWholeCalendarMonth(period)) {
    return null
  }

  const [year, month] = period.startDate.split('-').map(Number)

  const previousYear = month === 1 ? year - 1 : year
  const previousMonth = month === 1 ? 12 : month - 1

  const formattedYear = String(previousYear).padStart(4, '0')
  const formattedMonth = String(previousMonth).padStart(2, '0')

  const previousStartDate = `${formattedYear}-${formattedMonth}-01`

  const previousIsLeapYear =
    previousYear % 4 === 0 && (previousYear % 100 !== 0 || previousYear % 400 === 0)

  const previousDaysInMonth = [
    31,
    previousIsLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][previousMonth - 1]

  return {
    startDate: previousStartDate,
    endDate: `${formattedYear}-${formattedMonth}-${String(previousDaysInMonth).padStart(2, '0')}`,
  }
}
