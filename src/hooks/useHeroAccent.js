import { useEffect, useRef } from 'react'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function rgbToRgba(r, g, b, a) {
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

export default function useHeroAccent(imageSrc) {
  const didRun = useRef(false)

  useEffect(() => {
    if (!imageSrc) return
    if (didRun.current) return
    didRun.current = true

    let cancelled = false

    const applyAccent = async () => {
      try {
        const img = new Image()
        img.decoding = 'async'
        img.src = imageSrc
        await img.decode().catch(() => {})

        if (cancelled) return

        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return

        // Sample a small grid to keep this fast.
        const w = 56
        const h = 56
        canvas.width = w
        canvas.height = h

        ctx.drawImage(img, 0, 0, w, h)

        const { data } = ctx.getImageData(0, 0, w, h)
        let sumR = 0
        let sumG = 0
        let sumB = 0
        let count = 0

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          if (a < 10) continue

          const maxC = Math.max(r, g, b)
          const minC = Math.min(r, g, b)
          const sat = maxC - minC
          const brightness = (r + g + b) / 3

          // Prefer “colorful but not neon/white” pixels.
          const ok = sat > 20 && brightness > 45 && brightness < 235
          if (!ok) continue

          sumR += r
          sumG += g
          sumB += b
          count++
        }

        if (count === 0) {
          // Fallback: simple average of non-transparent pixels.
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i]
            const g = data[i + 1]
            const b = data[i + 2]
            const a = data[i + 3]
            if (a < 10) continue
            sumR += r
            sumG += g
            sumB += b
            count++
          }
        }

        if (count === 0) return

        let r = Math.round(sumR / count)
        let g = Math.round(sumG / count)
        let b = Math.round(sumB / count)

        r = clamp(r, 0, 255)
        g = clamp(g, 0, 255)
        b = clamp(b, 0, 255)

        const root = document.documentElement
        root.style.setProperty('--accent-rgb', `${r}, ${g}, ${b}`)
        root.style.setProperty('--accent', `rgb(${r}, ${g}, ${b})`)
        root.style.setProperty('--accent-bg', rgbToRgba(r, g, b, 0.12))
        root.style.setProperty('--accent-border', rgbToRgba(r, g, b, 0.55))
      } catch {
        // Ignore accent extraction failures.
      }
    }

    applyAccent()

    return () => {
      cancelled = true
    }
  }, [imageSrc])
}

