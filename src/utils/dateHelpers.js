import {
  addDays,
  format,
  isSameDay as dfIsSameDay,
  isBefore as dfIsBefore,
  isWithinInterval as dfIsWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'

export const DATE_FORMAT_ISO = 'yyyy-MM-dd'
export const MONTH_KEY_FORMAT = 'yyyy-MM'

export function toISODate(date) {
  return format(startOfDay(date), DATE_FORMAT_ISO)
}

export function toMonthKey(date) {
  return format(startOfMonth(date), MONTH_KEY_FORMAT)
}

export function isSameDay(a, b) {
  return dfIsSameDay(startOfDay(a), startOfDay(b))
}

export function isBefore(a, b) {
  return dfIsBefore(startOfDay(a), startOfDay(b))
}

export function isWithinInclusive(date, start, end) {
  const s = startOfDay(start)
  const e = startOfDay(end)
  return dfIsWithinInterval(startOfDay(date), {
    start: s,
    end: e,
  })
}

export function getMonthLabel(date) {
  return format(date, 'MMMM yyyy')
}

export function getWeekdayShortLabels() {
  // Mon–Sun to match wall calendars.
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
}

export function getMonthGrid(viewDate) {
  const monthStart = startOfMonth(viewDate)
  // date-fns: weekStartsOn: 1 => Monday
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
}

