import React from 'react'
import { motion } from 'framer-motion'

export default function Header({
  theme,
  onToggleTheme,
  monthLabel,
  onPrevMonth,
  onNextMonth,
  selectionSummary,
  hasSelection,
  onClearSelection,
}) {
  const controlBase =
    theme === 'dark'
      ? 'border-white/15 bg-white/10 hover:bg-white/20 text-text hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.32)]'
      : 'border-slate-300/80 bg-white/90 hover:bg-white text-slate-800 shadow-sm'

  return (
    <div className={`rounded-3xl glass shadow-soft p-4 sm:p-5 ${theme === 'dark' ? 'border border-white/15' : 'border border-slate-300/70'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={onPrevMonth}
            whileTap={{ scale: 0.98 }}
            className={`h-11 w-11 rounded-2xl border transition-all duration-300 flex items-center justify-center ${controlBase}`}
            aria-label="Previous month"
          >
            <span className="text-lg leading-none">‹</span>
          </motion.button>

          <div className="min-w-[10rem]">
            <div className="text-sm font-medium text-text/70">Month</div>
            <div className="text-xl font-semibold tracking-tight">{monthLabel}</div>
          </div>

          <motion.button
            type="button"
            onClick={onNextMonth}
            whileTap={{ scale: 0.98 }}
            className={`h-11 w-11 rounded-2xl border transition-all duration-300 flex items-center justify-center ${controlBase}`}
            aria-label="Next month"
          >
            <span className="text-lg leading-none">›</span>
          </motion.button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block text-sm text-text/70">
            <span className="font-medium text-text/90">Range:</span> {selectionSummary}
          </div>

          <motion.button
            type="button"
            onClick={onClearSelection}
            disabled={!hasSelection}
            whileTap={{ scale: 0.98 }}
            className={`h-11 px-3 rounded-2xl border transition-all duration-300 text-sm font-medium ${
              hasSelection
                ? theme === 'dark'
                  ? 'border-white/15 bg-white/10 hover:bg-white/20 text-text'
                  : 'border-slate-300/80 bg-white/90 hover:bg-white text-slate-800 shadow-sm'
                : theme === 'dark'
                  ? 'border-white/10 bg-white/5 text-text/40 cursor-not-allowed'
                  : 'border-slate-300/70 bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
            aria-label="Clear date selection"
          >
            Clear
          </motion.button>

          <motion.button
            type="button"
            onClick={onToggleTheme}
            whileTap={{ scale: 0.98 }}
            className={`h-11 px-3 rounded-2xl border transition-all duration-300 flex items-center gap-2 ${controlBase}`}
            aria-label="Toggle theme"
          >
            <span className="text-sm font-medium">{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </motion.button>
        </div>
      </div>

      <div className="sm:hidden mt-3 text-sm text-text/70">
        <span className="font-medium text-text/90">Range:</span> {selectionSummary}
      </div>
    </div>
  )
}

