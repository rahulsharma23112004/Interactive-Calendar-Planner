import { useMemo, useState } from 'react'
import {
  addMonths,
  format,
  isBefore as dfIsBefore,
  startOfDay,
  startOfMonth,
  subMonths,
} from 'date-fns'
import { isSameDay } from '../utils/dateHelpers.js'

function normalizeDay(date) {
  return startOfDay(date)
}

export default function useCalendar() {
  const today = useMemo(() => startOfDay(new Date()), [])

  const [viewDate, setViewDate] = useState(() => startOfMonth(new Date()))
  const [rangeStart, setRangeStart] = useState(null) // Date | null
  const [rangeEnd, setRangeEnd] = useState(null) // Date | null

  const monthLabel = useMemo(() => format(viewDate, 'MMMM yyyy'), [viewDate])

  const hasFullRange = Boolean(rangeStart && rangeEnd)

  const selectionSummary = useMemo(() => {
    if (rangeStart && rangeEnd) {
      const left = format(rangeStart, 'MMM d')
      const right = format(rangeEnd, 'MMM d')
      return `${left} – ${right}`
    }
    if (rangeStart) return `${format(rangeStart, 'MMM d')} (pick an end date)`
    return 'Click a start date'
  }, [rangeStart, rangeEnd])

  const clearSelection = () => {
    setRangeStart(null)
    setRangeEnd(null)
  }

  const goPrevMonth = () => {
    setViewDate((d) => startOfMonth(subMonths(d, 1)))
    clearSelection()
  }

  const goNextMonth = () => {
    setViewDate((d) => startOfMonth(addMonths(d, 1)))
    clearSelection()
  }

  const onDayClick = (date) => {
    const clicked = normalizeDay(date)

    // If the user clicks a date outside the current month, switch the view and start a new selection.
    if (clicked.getMonth() !== viewDate.getMonth() || clicked.getFullYear() !== viewDate.getFullYear()) {
      setViewDate(startOfMonth(clicked))
      setRangeStart(clicked)
      setRangeEnd(null)
      return
    }

    // Start a new range if we don't have a start yet, or if the old range is complete.
    if (!rangeStart || rangeEnd) {
      setRangeStart(clicked)
      setRangeEnd(null)
      return
    }

    // We have a start but no end yet.
    if (!rangeEnd && rangeStart) {
      // Clicking the start date again toggles selection off.
      if (isSameDay(clicked, rangeStart)) {
        clearSelection()
        return
      }
      if (dfIsBefore(clicked, rangeStart) || isSameDay(clicked, rangeStart)) {
        // If the user picks an earlier end, swap automatically.
        setRangeEnd(rangeStart)
        setRangeStart(clicked)
        return
      }
      setRangeEnd(clicked)
    }
  }

  return {
    today,
    viewDate,
    rangeStart,
    rangeEnd,
    monthLabel,
    onDayClick,
    clearSelection,
    goPrevMonth,
    goNextMonth,
    selectionSummary,
    hasFullRange,
  }
}

