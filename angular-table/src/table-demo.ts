import { ChangeDetectionStrategy, Component, ElementRef, VERSION, ViewEncapsulation, afterNextRender, computed, signal, viewChild } from '@angular/core'
import { COLUMNS, Key, makeRows } from './rows'

const ROW_HEIGHT = 40
const VIEW_HEIGHT = 360
const MIN_WIDTH = 84
const MAX_WIDTH = 480
const EXTRA_ROWS = 4

interface Drag {
  key: Key
  startX: number
  offset: number
  active: boolean
}

@Component({
  selector: 'mm-table-root',
  templateUrl: './table-demo.html',
  styleUrl: './table-demo.css',
  encapsulation: ViewEncapsulation.ShadowDom,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableDemo {
  readonly angular = VERSION.full
  readonly rowHeight = ROW_HEIGHT
  readonly viewHeight = VIEW_HEIGHT
  readonly columns = COLUMNS

  private readonly rows = makeRows(10_000)
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller')

  readonly query = signal('')
  readonly order = signal<Key[]>(COLUMNS.map((c) => c.key))
  readonly widths = signal<Record<Key, number>>(Object.fromEntries(COLUMNS.map((c) => [c.key, c.width])) as Record<Key, number>)
  readonly sort = signal<{ key: Key; up: boolean }>({ key: 'id', up: true })
  readonly drag = signal<Drag | null>(null)
  readonly message = signal('')
  private readonly scrollTop = signal(0)

  /** Left edge of every column, worked out from the order and the widths. */
  readonly left = computed(() => {
    let x = 0
    const left = {} as Record<Key, number>
    for (const key of this.order()) {
      left[key] = x
      x += this.widths()[key]
    }
    return left
  })
  readonly totalWidth = computed(() => Object.values(this.widths()).reduce((a, b) => a + b, 0))

  readonly filtered = computed(() => {
    const words = this.query().trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return this.rows
    return this.rows.filter((r) => {
      const text = `${r.id} ${r.name} ${r.day} ${r.time} ${r.status}`.toLowerCase()
      return words.every((w) => text.includes(w))
    })
  })
  readonly sorted = computed(() => {
    const { key, up } = this.sort()
    const way = up ? 1 : -1
    return [...this.filtered()].sort((a, b) => (a.sort[key] - b.sort[key]) * way || a.sort.id - b.sort.id)
  })

  /** Only the rows in view are drawn, plus a few above and below. */
  readonly visible = computed(() => {
    const first = Math.max(0, Math.floor(this.scrollTop() / ROW_HEIGHT) - EXTRA_ROWS)
    const count = Math.ceil(VIEW_HEIGHT / ROW_HEIGHT) + EXTRA_ROWS * 2
    return this.sorted().slice(first, first + count).map((row, i) => ({ row, index: first + i }))
  })
  readonly total = computed(() => this.sorted().length.toLocaleString('en-IN'))

  constructor() {
    // Share spare width between the columns, so the table starts out filling its frame.
    afterNextRender(() => {
      const spare = this.scroller().nativeElement.clientWidth / this.totalWidth()
      if (spare <= 1) return
      this.widths.update((w) => Object.fromEntries(Object.entries(w).map(([k, v]) => [k, Math.floor(v * spare)])) as Record<Key, number>)
    })
  }

  search(event: Event) {
    this.query.set((event.target as HTMLInputElement).value)
    this.toTop()
  }

  clear(input: HTMLInputElement) {
    input.value = ''
    this.query.set('')
    this.toTop()
    input.focus()
  }

  scrolled(event: Event) {
    this.scrollTop.set((event.target as HTMLElement).scrollTop)
  }

  sortBy(key: Key) {
    this.sort.update((s) => ({ key, up: s.key === key ? !s.up : true }))
    this.toTop()
    this.message.set(`Sorted by ${this.label(key)}, ${this.sort().up ? 'ascending' : 'descending'}`)
  }

  ariaSort(key: Key) {
    return this.sort().key !== key ? 'none' : this.sort().up ? 'ascending' : 'descending'
  }

  // Move a column: drag its heading, or focus it and press Alt with an arrow key.
  dragStart(event: PointerEvent, key: Key) {
    if (event.button !== 0) return
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    this.drag.set({ key, startX: event.clientX, offset: 0, active: false })
  }

  dragMove(event: PointerEvent) {
    const drag = this.drag()
    if (!drag) return
    const offset = event.clientX - drag.startX
    if (!drag.active && Math.abs(offset) < 6) return
    const middle = this.left()[drag.key] + offset + this.widths()[drag.key] / 2
    const before = this.left()[drag.key]
    const others = this.order().filter((k) => k !== drag.key)
    let x = 0
    let at = 0
    for (const key of others) {
      if (middle > x + this.widths()[key] / 2) at++
      x += this.widths()[key]
    }
    this.place(drag.key, at)
    // The column may have a new home, so keep it under the pointer.
    const shift = this.left()[drag.key] - before
    this.drag.set({ ...drag, active: true, startX: drag.startX + shift, offset: offset - shift })
  }

  dragEnd(key: Key) {
    const drag = this.drag()
    this.drag.set(null)
    if (!drag) return
    if (drag.active) this.announce(key)
    else this.sortBy(key)
  }

  keys(event: KeyboardEvent, key: Key) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      this.sortBy(key)
    } else if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      this.place(key, this.order().indexOf(key) + (event.key === 'ArrowRight' ? 1 : -1))
      this.announce(key)
    }
  }

  resizeStart(event: PointerEvent, key: Key) {
    event.stopPropagation()
    const handle = event.currentTarget as HTMLElement
    const startX = event.clientX
    const start = this.widths()[key]
    handle.setPointerCapture(event.pointerId)
    const move = (e: PointerEvent) => this.resize(key, start + e.clientX - startX)
    const end = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('lostpointercapture', end)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('lostpointercapture', end)
  }

  resizeKeys(event: KeyboardEvent, key: Key) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    event.stopPropagation()
    this.resize(key, this.widths()[key] + (event.key === 'ArrowRight' ? 16 : -16))
  }

  private resize(key: Key, width: number) {
    this.widths.update((w) => ({ ...w, [key]: Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width))) }))
  }

  private place(key: Key, at: number) {
    const others = this.order().filter((k) => k !== key)
    const index = Math.max(0, Math.min(others.length, at))
    this.order.set([...others.slice(0, index), key, ...others.slice(index)])
  }

  private announce(key: Key) {
    this.message.set(`${this.label(key)} is now column ${this.order().indexOf(key) + 1} of ${this.order().length}`)
  }

  private label(key: Key) {
    return COLUMNS.find((c) => c.key === key)!.label
  }

  private toTop() {
    this.scroller().nativeElement.scrollTop = 0
    this.scrollTop.set(0)
  }
}
