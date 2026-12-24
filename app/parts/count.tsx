'use client'

import { useEffect, useRef } from 'react'
import { useMotion } from './settings'

/** Counts up once, when it first comes into view. The real number is in the HTML from the start. */
export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null)
  const motion = useMotion()

  useEffect(() => {
    const el = ref.current
    const [, digits, suffix] = value.match(/^([\d.]+)(.*)$/) ?? []
    if (!el || !digits || !motion) return
    const places = digits.split('.')[1]?.length ?? 0
    let frame = 0
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        let start = 0
        const tick = (now: number) => {
          start ||= now
          const p = Math.min(1, (now - start) / 1100)
          el.textContent = (Number(digits) * (1 - (1 - p) ** 3)).toFixed(places) + suffix
          if (p < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 1 },
    )
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      el.textContent = value
    }
  }, [value, motion])

  return <strong ref={ref}>{value}</strong>
}
