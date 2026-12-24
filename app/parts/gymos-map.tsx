'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotion } from './settings'

const PLANS = {
  today: {
    label: 'Today',
    nodes: [
      ['Browser', 'member or gym owner'],
      ['Vercel', 'web app'],
      ['Railway', 'back end'],
      ['Supabase', 'PostgreSQL'],
      ['Upstash', 'Redis'],
      ['Cloudflare R2', 'files'],
    ],
  },
  aws: {
    label: 'Planned on AWS',
    nodes: [
      ['Browser', 'member or gym owner'],
      ['CloudFront', 'web app from S3'],
      ['ECS Fargate', 'back end in Docker'],
      ['RDS', 'PostgreSQL'],
      ['ElastiCache', 'Redis'],
      ['S3', 'files'],
    ],
  },
} as const
type Plan = keyof typeof PLANS

const H = 46
const BOXES = [
  { x: 180, y: 30, w: 196 },
  { x: 180, y: 116, w: 196 },
  { x: 180, y: 202, w: 196 },
  { x: 62, y: 300, w: 108 },
  { x: 180, y: 300, w: 108 },
  { x: 298, y: 300, w: 108 },
]
const LINKS = [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]]
const end = (from: number, to: number) => {
  const a = BOXES[from]
  const b = BOXES[to]
  return { x1: a.x + (b.x - a.x) * 0.45, y1: a.y + H / 2, x2: b.x, y2: b.y - H / 2 }
}

// One request going down the stack, then the answer coming back up.
const STAGES = [
  { links: [0], back: false, lit: [1] },
  { links: [1], back: false, lit: [2] },
  { links: [2, 3, 4], back: false, lit: [3, 4, 5] },
  { links: [2, 3, 4], back: true, lit: [2] },
  { links: [1], back: true, lit: [1] },
  { links: [0], back: true, lit: [0] },
]
const MOVE = 620
const HOLD = 180
const REST = 900
const CYCLE = STAGES.length * (MOVE + HOLD) + REST

export function GymosMap() {
  const [plan, setPlan] = useState<Plan>('today')
  const [paused, setPaused] = useState(false)
  const motion = useMotion()
  const svg = useRef<SVGSVGElement>(null)
  const playing = motion && !paused

  useEffect(() => {
    const el = svg.current
    if (!el || !playing) return
    const dots = [...el.querySelectorAll<SVGCircleElement>('.map-dot')]
    const boxes = [...el.querySelectorAll<SVGGElement>('.map-node')]
    let frame = 0
    let start = 0
    const clear = () => {
      dots.forEach((d) => d.setAttribute('opacity', '0'))
      boxes.forEach((b) => b.classList.remove('lit', 'lit-back'))
    }
    const tick = (now: number) => {
      start ||= now
      const t = (now - start) % CYCLE
      const n = Math.floor(t / (MOVE + HOLD))
      const stage = STAGES[n]
      clear()
      if (stage) {
        const raw = Math.min(1, (t - n * (MOVE + HOLD)) / MOVE)
        const p = raw < 0.5 ? 2 * raw * raw : 1 - (-2 * raw + 2) ** 2 / 2
        if (raw < 1) {
          stage.links.forEach((link, i) => {
            const { x1, y1, x2, y2 } = end(LINKS[link][0], LINKS[link][1])
            const k = stage.back ? 1 - p : p
            dots[i].setAttribute('cx', String(x1 + (x2 - x1) * k))
            dots[i].setAttribute('cy', String(y1 + (y2 - y1) * k))
            dots[i].setAttribute('opacity', '1')
            dots[i].classList.toggle('back', stage.back)
          })
        }
        const lit = raw < 1 ? (n ? STAGES[n - 1].lit : [0]) : stage.lit
        lit.forEach((b) => boxes[b].classList.add(stage.back || (n === 3 && raw < 1) ? 'lit-back' : 'lit'))
      }
      frame = requestAnimationFrame(tick)
    }
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      start = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(tick)
      else clear()
    })
    seen.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      clear()
    }
  }, [playing, plan])

  const { nodes, label } = PLANS[plan]
  return (
    <figure className="map">
      <div className="map-bar">
        <div className="map-switch" role="group" aria-label="Hosting">
          {(Object.keys(PLANS) as Plan[]).map((key) => (
            <button type="button" key={key} aria-pressed={plan === key} onClick={() => setPlan(key)}>
              {PLANS[key].label}
            </button>
          ))}
        </div>
        {motion && (
          <button type="button" className="map-pause" onClick={() => setPaused(!paused)}>
            {paused ? 'Play' : 'Pause'}
          </button>
        )}
      </div>
      <svg ref={svg} viewBox="0 0 360 330" role="img" aria-label={`GymOS, ${label.toLowerCase()}: ${nodes.map(([name, role]) => `${name}, ${role}`).join('; ')}`}>
        {LINKS.map(([a, b]) => (
          <line key={`${a}${b}`} className="map-link" {...end(a, b)} />
        ))}
        {nodes.map(([name, role], i) => {
          const { x, y, w } = BOXES[i]
          return (
            <g key={i} className="map-node">
              <rect x={x - w / 2} y={y - H / 2} width={w} height={H} />
              <g key={name} className="map-text" style={{ ['--i' as string]: i }}>
                <text x={x} y={y - 3} className="map-name">{name}</text>
                <text x={x} y={y + 14} className="map-role">{role}</text>
              </g>
            </g>
          )
        })}
        {[0, 1, 2].map((i) => <circle key={i} className="map-dot" r="5" opacity="0" />)}
      </svg>
    </figure>
  )
}
