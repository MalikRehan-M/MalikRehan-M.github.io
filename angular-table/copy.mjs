// Puts the built bundle where the Next.js site serves it from.
import { cpSync, mkdirSync } from 'node:fs'

mkdirSync('../public/ng', { recursive: true })
cpSync('dist/browser/main.js', '../public/ng/table.js')
