'use client'

import { useSyncExternalStore } from 'react'

// Theme and motion live on <html>, so CSS can read them and they are set before the first paint.
export const BOOT = `(function(){var d=document.documentElement,t,m;try{t=localStorage.getItem('theme');m=localStorage.getItem('motion')}catch(e){}
if(t==='light')d.classList.add('light');
d.dataset.motion=m||(matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on')})()`

const listeners = new Set<() => void>()
const tell = () => listeners.forEach((fn) => fn())
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private windows can refuse storage. The choice then lasts for this visit.
  }
}

const root = () => document.documentElement

export const useMotion = () => useSyncExternalStore(subscribe, () => root().dataset.motion !== 'off', () => false)
export const useLight = () => useSyncExternalStore(subscribe, () => root().classList.contains('light'), () => false)

export function toggleMotion() {
  const next = root().dataset.motion === 'off' ? 'on' : 'off'
  root().dataset.motion = next
  save('motion', next)
  tell()
}

/** The new theme opens as a circle from the button that was pressed. */
export function toggleTheme(from?: Element | null) {
  const change = () => {
    save('theme', root().classList.toggle('light') ? 'light' : 'dark')
    tell()
  }
  if (root().dataset.motion === 'off' || !document.startViewTransition) return change()

  const box = from?.getBoundingClientRect()
  const x = box ? box.left + box.width / 2 : innerWidth / 2
  const y = box ? box.top + box.height / 2 : 0
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  document
    .startViewTransition(change)
    .ready.then(() =>
      root().animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 520, easing: 'cubic-bezier(.3,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {})
}
