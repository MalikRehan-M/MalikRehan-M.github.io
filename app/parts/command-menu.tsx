'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Menu, Search } from 'lucide-react'
import { toggleMotion, toggleTheme, useLight, useMotion } from './settings'

interface Command {
  name: string
  hint: string
  words?: string
  run: () => void
}

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export function CommandMenu({ sections, email, links }: { sections: string[][]; email: string; links: string[][] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  const [note, setNote] = useState('')
  const [mac, setMac] = useState(false)
  const motion = useMotion()
  const light = useLight()

  const close = () => dialog.current?.close()
  const open = () => {
    if (!dialog.current || dialog.current.open) return
    setQuery('')
    setAt(0)
    setNote('')
    dialog.current.showModal()
    // On a phone, focusing the field would open the keyboard over the list.
    if (matchMedia('(pointer: fine)').matches) input.current?.focus()
    else dialog.current.focus()
  }

  useEffect(() => {
    setMac(/mac|iphone|ipad/i.test(navigator.platform))
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dialog.current?.open) close()
        else open()
      }
    }
    addEventListener('keydown', keys)
    return () => removeEventListener('keydown', keys)
  }, [])

  const commands = useMemo<Command[]>(
    () => [
      ...sections.map(([label, href]) => ({
        name: label,
        hint: 'Go to section',
        run: () => {
          close()
          document.querySelector(href)?.scrollIntoView()
          history.replaceState(null, '', href)
        },
      })),
      ...links.map(([label, href, words]) => ({
        name: label,
        hint: 'Opens a new tab',
        words,
        run: () => {
          close()
          window.open(href, '_blank', 'noopener')
        },
      })),
      {
        name: 'Copy email address',
        hint: email,
        words: 'contact mail hire',
        run: () => {
          navigator.clipboard.writeText(email).then(
            () => setNote('Email address copied'),
            () => setNote(`Copying is blocked here. The address is ${email}`),
          )
        },
      },
      {
        name: light ? 'Use dark theme' : 'Use light theme',
        hint: 'Remembered',
        words: 'theme mode colour color',
        run: () => {
          close()
          toggleTheme()
        },
      },
      {
        name: motion ? 'Turn animations off' : 'Turn animations on',
        hint: 'Remembered',
        words: 'motion movement animation',
        run: () => {
          toggleMotion()
          close()
        },
      },
    ],
    [sections, links, email, light, motion],
  )

  const words = plain(query).split(/\s+/).filter(Boolean)
  const found = commands.filter((c) => words.every((w) => plain(`${c.name} ${c.words ?? ''}`).includes(w)))
  const index = Math.min(at, Math.max(0, found.length - 1))

  const keys = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (step && found.length) {
      e.preventDefault()
      const next = (index + step + found.length) % found.length
      setAt(next)
      document.getElementById(`command-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter' && e.target === input.current && found[index]) {
      e.preventDefault()
      found[index].run()
    }
  }

  return (
    <>
      <button className="menu-open" type="button" aria-haspopup="dialog" aria-label={`Menu, ${mac ? '⌘ K' : 'Ctrl K'}`} aria-keyshortcuts="Control+K Meta+K" onClick={open}>
        <Search className="menu-search" />
        <Menu className="menu-lines" />
        <kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <dialog
        ref={dialog}
        className="menu"
        aria-label="Menu"
        tabIndex={-1}
        onKeyDown={keys}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <div className="menu-box">
          <div className="menu-top">
            <Search />
            <input
              ref={input}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setAt(0)
                setNote('')
              }}
              placeholder="Go to a section or find an action"
              aria-label="Go to a section or find an action"
              role="combobox"
              aria-expanded="true"
              aria-controls="command-list"
              aria-activedescendant={found.length ? `command-${index}` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            <button type="button" onClick={close}>Close</button>
          </div>
          <ul id="command-list" role="listbox" aria-label="Actions">
            {found.map((command, i) => (
              <li
                key={command.name}
                id={`command-${i}`}
                role="option"
                aria-selected={i === index}
                onPointerMove={() => setAt(i)}
                onClick={command.run}
              >
                <span>{command.name}</span>
                <small>{command.hint}</small>
              </li>
            ))}
          </ul>
          {!found.length && <p className="menu-note">Nothing matches “{query}”. Try résumé, project or email.</p>}
          <p className="menu-note" aria-live="polite">{note}</p>
        </div>
      </dialog>
    </>
  )
}
