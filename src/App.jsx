import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import heroImg from './assets/hero.png'
import Calendar from './components/Calendar.jsx'
import Header from './components/Header.jsx'
import NotesPanel from './components/NotesPanel.jsx'
import useCalendar from './hooks/useCalendar.js'
import useHeroAccent from './hooks/useHeroAccent.js'

export default function App() {
  const prefersDark = useMemo(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  }, [])

  const [theme, setTheme] = useState(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('wallcalendar:theme') : null
    if (saved === 'light' || saved === 'dark') return saved
    return 'dark'
  })

  const {
    viewDate,
    rangeStart,
    rangeEnd,
    monthLabel,
    onDayClick,
    clearSelection,
    goPrevMonth,
    goNextMonth,
    selectionSummary,
  } = useCalendar()

  // Computes accent colors from the hero image and injects them into CSS variables.
  useHeroAccent(heroImg)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('wallcalendar:theme', theme)
  }, [theme])

  // Premium interactive hero tilt/parallax.
  const heroRef = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 280, damping: 30 })
  const sy = useSpring(my, { stiffness: 280, damping: 30 })
  const rotateX = useTransform(sy, [-0.5, 0.5], [7, -7])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9])
  const sheenX = useTransform(sx, [-0.5, 0.5], ['25%', '75%'])
  const sheenY = useTransform(sy, [-0.5, 0.5], ['30%', '70%'])
  const imageX = useTransform(sx, [-0.5, 0.5], [-10, 10])
  const imageY = useTransform(sy, [-0.5, 0.5], [-8, 8])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="noise-overlay" />
      <motion.div
        className={`pointer-events-none absolute -top-16 -left-20 h-72 w-72 rounded-full blur-[90px] ${
          theme === 'dark' ? 'bg-purple-500/10' : 'bg-purple-400/20'
        }`}
        animate={{ x: [0, 36, -20, 0], y: [0, 28, 45, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`pointer-events-none absolute top-1/3 right-0 h-80 w-80 rounded-full blur-[95px] ${
          theme === 'dark' ? 'bg-blue-500/8' : 'bg-blue-400/20'
        }`}
        animate={{ x: [0, -28, 14, 0], y: [0, -20, 30, 0] }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <motion.section
          ref={heroRef}
          className="relative overflow-hidden rounded-3xl shadow-soft glass h-[40vh] min-h-[12rem] max-h-[22rem] mb-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{
            transformStyle: 'preserve-3d',
            rotateX,
            rotateY,
          }}
          onMouseMove={(e) => {
            const el = heroRef.current
            if (!el) return
            const rect = el.getBoundingClientRect()
            const px = (e.clientX - rect.left) / rect.width - 0.5
            const py = (e.clientY - rect.top) / rect.height - 0.5
            mx.set(px)
            my.set(py)
          }}
          onMouseLeave={() => {
            mx.set(0)
            my.set(0)
          }}
        >
          <motion.img
            src={heroImg}
            alt="Wall calendar hero"
            className="h-full w-full object-cover scale-[1.03]"
            draggable={false}
            style={{ translateX: imageX, translateY: imageY }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-700/35 via-indigo-500/15 to-blue-500/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <motion.div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(1000px 560px at ${sheenX} ${sheenY}, rgba(255,255,255,0.22), transparent 62%)`,
            }}
          />

          <div className="absolute inset-0 p-6 sm:p-8 lg:p-10 flex flex-col justify-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white/90 text-sm w-fit mb-3">
                <span className="h-2 w-2 rounded-full bg-[rgba(var(--accent-rgb),1)] shadow-[0_0_20px_rgba(var(--accent-rgb),0.55)]" />
                <span className="font-medium">Interactive Planner</span>
              </div>
              <h1 className="text-white text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight">
                {monthLabel}
              </h1>
              <p className="text-white/85 mt-3 text-sm sm:text-base max-w-2xl">
                Pick a start and end date for a smooth animated range. Notes auto-save and stay linked to your selection.
              </p>
            </div>
          </div>
        </motion.section>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-6 items-stretch"
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.08 } },
          }}
        >
          <motion.section
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-4 h-full order-2 lg:order-1"
          >
            <NotesPanel theme={theme} viewDate={viewDate} rangeStart={rangeStart} rangeEnd={rangeEnd} className="h-full" />
          </motion.section>

          <motion.section
            variants={{ hidden: { opacity: 0, x: 18 }, show: { opacity: 1, x: 0 } }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-4 h-full order-1 lg:order-2"
          >
            <Header
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              monthLabel={monthLabel}
              onPrevMonth={goPrevMonth}
              onNextMonth={goNextMonth}
              selectionSummary={selectionSummary}
              hasSelection={Boolean(rangeStart)}
              onClearSelection={clearSelection}
            />
            <Calendar
              theme={theme}
              viewDate={viewDate}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              onDayClick={onDayClick}
            />
          </motion.section>
        </motion.div>
      </div>
    </div>
  )
}

