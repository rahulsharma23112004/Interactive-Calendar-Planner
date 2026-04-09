import { useEffect, useState } from 'react'
import Calendar from './components/Calendar.jsx'
import Header from './components/Header.jsx'
import NotesPanel from './components/NotesPanel.jsx'
import useCalendar from './hooks/useCalendar.js'
import useHeroAccent from './hooks/useHeroAccent.js'
import heroImg from './assets/hero.svg'

export default function App() {
  const [theme, setTheme] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light',
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useHeroAccent(heroImg)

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

  return (
    <div
      className={`min-h-svh ${theme === 'dark' ? 'bg-[#0c0d12]' : 'bg-bg'}`}
    >
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <header className="mb-8 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-text-h mb-2">
            Interactive calendar
          </h1>
          <p className="text-text/70 text-sm sm:text-base max-w-xl">
            Select a date or range, then add notes. Everything is saved in your
            browser with{' '}
            <span className="font-mono text-xs">localStorage</span>.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(280px,380px)] gap-6 items-start">
          <div className="space-y-4">
            <Header
              theme={theme}
              onToggleTheme={() =>
                setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
              }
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
          </div>
          <NotesPanel
            theme={theme}
            viewDate={viewDate}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            className="lg:min-h-[560px]"
          />
        </div>
      </div>
    </div>
  )
}
