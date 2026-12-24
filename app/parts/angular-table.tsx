'use client'

import { createElement, useEffect, useRef, useState } from 'react'

const SRC = '/ng/table.js'

/** Loads the Angular bundle only when the visitor gets near it. */
export function AngularTable() {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'waiting' | 'ready' | 'failed'>('waiting')

  useEffect(() => {
    if (!ref.current) return
    let gone = false
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        if (!document.querySelector(`script[src="${SRC}"]`)) {
          const script = Object.assign(document.createElement('script'), { type: 'module', src: SRC })
          script.onerror = () => {
            script.remove()
            if (!gone) setState('failed')
          }
          document.head.append(script)
        }
        customElements.whenDefined('mm-table').then(() => gone || setState('ready'))
      },
      { rootMargin: '500px' },
    )
    seen.observe(ref.current)
    return () => {
      gone = true
      seen.disconnect()
    }
  }, [])

  return (
    <div className="ng-frame" ref={ref}>
      {state === 'ready' && createElement('mm-table')}
      {state === 'waiting' && <p>Loading the Angular table</p>}
      {state === 'failed' && <p>The table did not load. Check your connection and refresh the page.</p>}
    </div>
  )
}
