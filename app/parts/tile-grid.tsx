'use client'

import { useEffect, useRef } from 'react'
import { useLight, useMotion } from './settings'

interface Walker {
  x: number
  y: number
  left: number
  next: number
}

/** Messages hop from tile to tile, and tiles light up under the pointer. */
export function TileGrid() {
  const ref = useRef<HTMLCanvasElement>(null)
  const motion = useMotion()
  const light = useLight()

  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !hero || !ctx) return

    const line = light ? '#dbe2e0' : '#1a2325'
    const steel = light ? '86, 128, 152' : '112, 151, 173'
    const copper = light ? '190, 110, 72' : '168, 86, 47'
    const heat = new Map<string, { a: number; rgb: string }>()
    let size = 60
    let cols = 0
    let rows = 0
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let walkers: Walker[] = []
    let nextWalk = 0

    const warm = (x: number, y: number, a: number, rgb: string) => {
      const key = `${x},${y}`
      if (x >= 0 && y >= 0 && x < cols && y < rows && (heat.get(key)?.a ?? 0) < a) heat.set(key, { a, rgb })
    }

    const paint = () => {
      ctx.clearRect(0, 0, width, height)
      heat.forEach(({ a, rgb }, key) => {
        const [x, y] = key.split(',').map(Number)
        ctx.fillStyle = `rgba(${rgb}, ${a})`
        ctx.fillRect(width - (x + 1) * size, y * size, size, size)
      })
      ctx.strokeStyle = line
      ctx.beginPath()
      for (let x = 0; x <= cols; x++) {
        ctx.moveTo(width - x * size - 0.5, 0)
        ctx.lineTo(width - x * size - 0.5, height)
      }
      for (let y = 0; y <= rows; y++) {
        ctx.moveTo(0, y * size + 0.5)
        ctx.lineTo(width, y * size + 0.5)
      }
      ctx.stroke()
    }

    const still = () => {
      heat.clear()
      ;[[1, 2], [2, 4], [4, 3]].forEach(([x, y], i) => warm(x, y, 0.55, i ? steel : copper))
      paint()
    }

    const fit = () => {
      const box = hero.getBoundingClientRect()
      const ratio = Math.min(2, devicePixelRatio || 1)
      width = box.width
      height = box.height
      size = width < 760 ? 44 : 60
      cols = Math.ceil(width / size)
      rows = Math.ceil(height / size)
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (motion) paint()
      else still()
    }

    const tick = (now: number) => {
      if (now > nextWalk && walkers.length < 3) {
        nextWalk = now + 900 + Math.random() * 1100
        // Columns count from the right edge, away from the title.
        walkers.push({ x: Math.floor(Math.random() * Math.max(3, cols * 0.4)), y: 1 + Math.floor(Math.random() * (rows - 2)), left: 5 + Math.floor(Math.random() * 4), next: now })
      }
      walkers = walkers.filter((w) => {
        if (now < w.next) return true
        w.next = now + 130
        w.left--
        warm(w.x, w.y, w.left ? 0.5 : 0.85, w.left ? steel : copper)
        if (Math.random() < 0.5) w.x += Math.random() < 0.5 ? 1 : -1
        else w.y += Math.random() < 0.5 ? 1 : -1
        w.x = Math.max(0, Math.min(cols - 1, w.x))
        w.y = Math.max(1, Math.min(rows - 1, w.y))
        return w.left > 0
      })
      heat.forEach((h, key) => {
        h.a *= 0.968
        if (h.a < 0.02) heat.delete(key)
      })
      paint()
      frame = visible ? requestAnimationFrame(tick) : 0
    }

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const x = Math.floor((width - (e.clientX - box.left)) / size)
      const y = Math.floor((e.clientY - box.top) / size)
      warm(x, y, 0.75, copper)
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => warm(x + dx, y + dy, 0.3, steel))
    }

    fit()
    const resize = new ResizeObserver(fit)
    resize.observe(hero)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (motion && visible && !frame) frame = requestAnimationFrame(tick)
    })
    if (motion) {
      seen.observe(hero)
      hero.addEventListener('pointermove', move)
    }
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      hero.removeEventListener('pointermove', move)
    }
  }, [motion, light])

  return <canvas ref={ref} className="tile-grid" aria-hidden="true" />
}
