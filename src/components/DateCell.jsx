import React from 'react'
import { motion } from 'framer-motion'

export default function DateCell({
  theme,
  date,
  isToday,
  isStart,
  isEnd,
  isInRange,
  isDisabled,
  isOtherMonth,
  onClick,
}) {
  const day = date.getDate()

  let variant = 'default'
  if (isStart || isEnd) variant = 'edge'
  else if (isInRange) variant = 'range'

  const base =
    'relative flex items-center justify-center select-none w-11 sm:w-12 md:w-14 h-11 sm:h-12 md:h-14 mx-auto rounded-full border transition-all duration-300'

  const muted = isOtherMonth ? 'opacity-40' : ''
  const disabled = isDisabled
    ? 'opacity-20 cursor-not-allowed'
    : 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(var(--accent-rgb),0.35)]'

  const styleByVariant =
    variant === 'edge'
      ? 'bg-gradient-to-br from-purple-500 via-indigo-500 to-blue-500 text-white border-white/30 shadow-[0_0_24px_rgba(var(--accent-rgb),0.55)]'
      : variant === 'range'
        ? theme === 'dark'
          ? 'bg-[rgba(var(--accent-rgb),0.2)] border-[rgba(var(--accent-rgb),0.36)]'
          : 'bg-[rgba(var(--accent-rgb),0.15)] border-[rgba(var(--accent-rgb),0.28)]'
        : theme === 'dark'
          ? 'bg-white/[0.06] border-white/[0.12]'
          : 'bg-white/90 border-slate-300/80 shadow-sm'

  return (
    <motion.button
      type="button"
      layout
      onClick={() => {
        if (isDisabled) return
        onClick(date)
      }}
      disabled={isDisabled}
      className={`${base} ${muted} ${disabled} ${styleByVariant} ${
        isToday ? 'ring-2 ring-[rgba(var(--accent-rgb),0.45)]' : ''
      }`}
      whileHover={isDisabled ? undefined : { scale: 1.06 }}
      whileTap={isDisabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      aria-label={`Select ${date.toDateString()}`}
    >
      {isInRange && !isStart && !isEnd && (
        <motion.span
          layoutId="rangeGlowTrail"
          className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20"
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        />
      )}
      {isToday && (
        <motion.span
          className="absolute -bottom-0.5 h-1.5 w-1.5 rounded-full bg-cyan-300"
          animate={{ opacity: [0.45, 1, 0.45], scale: [1, 1.25, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span className={isStart || isEnd ? 'font-semibold' : 'font-medium'}>{day}</span>
    </motion.button>
  )
}

