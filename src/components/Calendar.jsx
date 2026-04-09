import React, { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { format, startOfDay, isBefore } from 'date-fns'
import DateCell from './DateCell.jsx'
import { getMonthGrid, getWeekdayShortLabels, isSameDay, isWithinInclusive } from '../utils/dateHelpers.js'

export default function Calendar({ theme, viewDate, rangeStart, rangeEnd, onDayClick }) {
  const today = useMemo(() => startOfDay(new Date()), [])
  const disablePastDates = true

  const monthKey = useMemo(() => format(viewDate, 'yyyy-MM'), [viewDate])

  const grid = useMemo(() => getMonthGrid(viewDate), [viewDate])
  const weekdayLabels = useMemo(() => getWeekdayShortLabels(), [])

  const hasRange = Boolean(rangeStart && rangeEnd)
  const rangeStartDay = rangeStart ? startOfDay(rangeStart) : null
  const rangeEndDay = rangeEnd ? startOfDay(rangeEnd) : null

  return (
    <div className={`rounded-3xl glass shadow-soft p-4 sm:p-6 ${theme === 'dark' ? 'border border-white/15' : 'border border-slate-300/70'}`}>
      <div className="grid grid-cols-7 gap-1 mb-3">
        {weekdayLabels.map((label) => (
          <div key={label} className="text-[11px] tracking-wide uppercase font-semibold text-text/65 text-center py-1">
            {label}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={monthKey}
          initial={{ opacity: 0, x: 24, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -24, scale: 0.98 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="grid grid-cols-7 gap-2">
            {grid.map((date) => {
              const isOtherMonth = date.getMonth() !== viewDate.getMonth()
              const isToday = isSameDay(date, today)

              const isStart = rangeStartDay ? isSameDay(date, rangeStartDay) : false
              const isEnd = rangeEndDay ? isSameDay(date, rangeEndDay) : false

              const isInRange =
                rangeStartDay && rangeEndDay && isWithinInclusive(date, rangeStartDay, rangeEndDay)

              const isDisabled = disablePastDates ? isBefore(date, today) : false

              return (
                <DateCell
                  theme={theme}
                  key={date.toISOString()}
                  date={date}
                  isToday={isToday}
                  isStart={isStart}
                  isEnd={isEnd}
                  isInRange={hasRange ? isInRange : isStart}
                  isDisabled={isDisabled || false}
                  isOtherMonth={isOtherMonth}
                  onClick={onDayClick}
                />
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

