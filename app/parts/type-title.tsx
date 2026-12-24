'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotion } from './settings'

const LEAD = 'Building multi-tenant SaaS '
const HOME = 'with Angular, Node.js & AWS.'
const OTHERS = ['with Node.js microservices.', 'with Stripe billing built in.']
const STEP = 38

/**
 * The first pass is CSS only, so it starts before React loads and the full title is always in the HTML.
 * Then the grey half is retyped twice and comes to rest on the first version.
 */
export function TypeTitle() {
  const motion = useMotion()
  const [typed, setTyped] = useState<string | null>(null)
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    // Ask the page itself: the hook still holds the server's answer on the first run.
    if (document.documentElement.dataset.motion === 'off') {
      setTyped(HOME)
      return
    }
    let timer = 0
    let text = HOME
    const queue = [...OTHERS, HOME]
    const rest = () => {
      clearTimeout(timer)
      setTyped(HOME)
    }
    const erase = () => {
      if (text.length > 'with '.length) {
        text = text.slice(0, -1)
        setTyped(text)
        timer = window.setTimeout(erase, 20)
      } else {
        const next = queue.shift()
        if (next) write(next)
      }
    }
    const write = (next: string) => {
      if (text !== next) {
        text = next.slice(0, text.length + 1)
        setTyped(text)
        timer = window.setTimeout(() => write(next), 46)
      } else if (queue.length) {
        timer = window.setTimeout(erase, 1900)
      }
    }
    timer = window.setTimeout(erase, (LEAD.length + HOME.length) * STEP + 2600)

    // Nobody is reading it any more: stop, and leave the main title in place.
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting || rest())
    if (ref.current) seen.observe(ref.current)
    return () => {
      clearTimeout(timer)
      seen.disconnect()
    }
  }, [motion])

  let i = 0
  const letters = (text: string) =>
    text.split('').map((letter) => {
      const n = i++
      return (
        <span className="letter" style={{ ['--i' as string]: n }} key={n}>
          {letter}
        </span>
      )
    })

  return (
    <h1 ref={ref} className="type-title">
      <span className="sr-only">{LEAD + HOME}</span>
      <span className="type-hold" aria-hidden="true">
        {LEAD}
        {HOME}
      </span>
      <span className="type-live" aria-hidden="true">
        {typed === null ? (
          <>
            {letters(LEAD)}
            <span className="soft">{letters(HOME)}</span>
          </>
        ) : (
          <>
            {LEAD}
            <span className="soft">{typed}</span>
            <i className={typed === HOME ? 'caret caret-rest' : 'caret'} />
          </>
        )}
      </span>
    </h1>
  )
}
