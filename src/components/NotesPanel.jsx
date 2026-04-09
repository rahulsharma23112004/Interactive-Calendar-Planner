import React, { useEffect, useMemo, useRef, useState } from 'react'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { toISODate, toMonthKey } from '../utils/dateHelpers.js'

const STORAGE_PREFIX = 'wallcalendar:v1:'

function decodeStored(value) {
  if (value == null) return { notes: '', savedAt: null, entries: [] }
  const trimmed = String(value).trim()
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed)
      const entries = Array.isArray(parsed?.entries)
        ? parsed.entries.filter((item) => item && typeof item.text === 'string')
        : []
      return {
        notes: typeof parsed?.notes === 'string' ? parsed.notes : '',
        savedAt: typeof parsed?.savedAt === 'number' ? parsed.savedAt : null,
        entries,
      }
    } catch {
      return { notes: trimmed, savedAt: null, entries: [] }
    }
  }
  return { notes: trimmed, savedAt: null, entries: [] }
}

function encodeStored(notes, savedAt, entries) {
  return JSON.stringify({ notes, savedAt, entries })
}

function safeRead(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export default function NotesPanel({ theme, viewDate, rangeStart, rangeEnd, className = '' }) {
  // Treat a single selected date as a 1-day range so notes always “stick” to what the user clicked.
  const hasSelection = Boolean(rangeStart)
  const effectiveStart = rangeStart
  const effectiveEnd = rangeEnd ?? rangeStart
  const hasEffectiveRange = Boolean(effectiveStart && effectiveEnd)

  const storageKey = useMemo(() => {
    if (hasEffectiveRange) {
      return `${STORAGE_PREFIX}range:${toISODate(effectiveStart)}:${toISODate(effectiveEnd)}`
    }
    return `${STORAGE_PREFIX}month:${toMonthKey(viewDate)}`
  }, [hasEffectiveRange, effectiveStart, effectiveEnd, viewDate])

  const placeholder = useMemo(() => {
    if (hasEffectiveRange) {
      const s = format(effectiveStart, 'MMM d')
      const e = format(effectiveEnd, 'MMM d')
      if (s === e) return `Notes for ${s}`
      return `Notes for ${s} – ${e}`
    }
    return `Monthly notes for ${format(viewDate, 'MMMM yyyy')}`
  }, [hasEffectiveRange, effectiveStart, effectiveEnd, viewDate])

  const heading = useMemo(() => {
    if (hasEffectiveRange) return 'Selection Notes'
    return 'Month Notes'
  }, [hasEffectiveRange])

  const [notes, setNotes] = useState('')
  const [savedAt, setSavedAt] = useState(null)
  const [entries, setEntries] = useState([])
  const didHydrate = useRef(false)

  useEffect(() => {
    const stored = safeRead(storageKey)
    const decoded = decodeStored(stored)
    setNotes(decoded.notes ?? '')
    setSavedAt(decoded.savedAt ?? (decoded.notes ? Date.now() : null))
    setEntries(decoded.entries ?? [])
    didHydrate.current = true
  }, [storageKey])

  useEffect(() => {
    if (!didHydrate.current) return
    // Lightweight “auto-save” to make screen recording demos feel immediate.
    const t = window.setTimeout(() => {
      const now = Date.now()
      const ok = safeWrite(storageKey, encodeStored(notes, now, entries))
      if (ok) setSavedAt(now)
    }, 650)
    return () => window.clearTimeout(t)
  }, [notes, storageKey, entries])

  return (
    <motion.div
      className={`rounded-3xl glass shadow-soft p-4 sm:p-5 h-full flex flex-col ${theme === 'dark' ? 'border border-white/15' : 'border border-slate-300/70'} ${className}`}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-medium text-text/70">{heading}</div>
          <div className="text-lg font-semibold tracking-tight">{placeholder}</div>
          {!hasSelection && (
            <div className="mt-1 text-sm text-text/60">
              Tip: select a day (or range) to attach notes to it.
            </div>
          )}
        </div>

        <div className="flex flex-col items-end">
          <div className="text-sm text-text/60">{hasEffectiveRange ? 'Selected' : 'Current month'}</div>
          <motion.div
            className="mt-1 text-xs text-text/60 flex items-center gap-2"
            initial={false}
            animate={{ opacity: savedAt ? 1 : 0.55 }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: savedAt ? 'rgba(var(--accent-rgb),1)' : 'rgba(148,163,184,0.6)',
                boxShadow: savedAt ? '0 0 16px rgba(var(--accent-rgb),0.45)' : 'none',
              }}
            />
            {savedAt ? 'Saved' : 'Not saved yet'}
          </motion.div>
        </div>
      </div>

      <div className="mt-4 flex-1 flex flex-col">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={placeholder}
          className={`w-full min-h-[180px] resize-none rounded-2xl px-4 py-3 text-[15px] leading-relaxed text-text-h placeholder:text-text/50 outline-none focus:ring-2 focus:ring-[rgba(var(--accent-rgb),0.5)] focus:shadow-[0_0_30px_rgba(var(--accent-rgb),0.22)] transition-all duration-300 ${
            theme === 'dark'
              ? 'border border-white/15 bg-white/[0.08]'
              : 'border border-slate-300/80 bg-white/95'
          }`}
          aria-label="Calendar notes"
        />

        <div className="mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (!notes.trim()) return
              const now = Date.now()
              const nextEntries = [
                {
                  id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
                  text: notes.trim(),
                  savedAt: now,
                },
                ...entries,
              ]
              setEntries(nextEntries)
              safeWrite(storageKey, encodeStored(notes, now, nextEntries))
              setSavedAt(now)
            }}
            className={`h-11 px-4 rounded-2xl border transition-all duration-300 text-sm font-medium ${
              theme === 'dark'
                ? 'border-white/15 bg-white/10 hover:bg-white/20 hover:shadow-[0_0_18px_rgba(var(--accent-rgb),0.35)]'
                : 'border-slate-300/80 bg-white/90 hover:bg-white text-slate-800 shadow-sm'
            }`}
          >
            Save now
          </button>
          <div className="text-xs text-text/60">
            Stored locally in <span className="font-mono">localStorage</span>
          </div>
        </div>

        <div
          className={`mt-4 rounded-2xl p-3 flex-1 overflow-hidden ${
            theme === 'dark'
              ? 'border border-white/10 bg-white/[0.04]'
              : 'border border-slate-300/75 bg-slate-50/90'
          }`}
        >
          <div className="text-sm font-medium text-text/80 mb-2">Previously saved notes</div>
          {entries.length === 0 ? (
            <div className="text-xs text-text/55">
              No saved notes yet for this {hasEffectiveRange ? 'selection' : 'month'}.
            </div>
          ) : (
            <div className="space-y-2 h-full overflow-auto pr-1">
              {entries.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl px-3 py-2 flex items-start justify-between gap-2 ${
                    theme === 'dark'
                      ? 'border border-white/10 bg-white/[0.06]'
                      : 'border border-slate-300/70 bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] text-text/55">
                      {item.savedAt ? new Date(item.savedAt).toLocaleString() : 'Saved note'}
                    </div>
                    <div className="text-sm text-text/85 break-words">{item.text}</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete saved note"
                    onClick={() => {
                      const nextEntries = entries.filter((n) => n.id !== item.id)
                      setEntries(nextEntries)
                      const now = Date.now()
                      safeWrite(storageKey, encodeStored(notes, now, nextEntries))
                      setSavedAt(now)
                    }}
                    className={`h-7 w-7 shrink-0 rounded-lg border transition ${
                      theme === 'dark'
                        ? 'border-white/15 bg-white/10 hover:bg-red-500/20 text-text/80 hover:text-red-200'
                        : 'border-slate-300/80 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600'
                    }`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

