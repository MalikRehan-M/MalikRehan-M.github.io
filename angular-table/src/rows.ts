export type Key = 'id' | 'name' | 'day' | 'time' | 'booked' | 'status'
export type Row = Record<Key, string> & { sort: Record<Key, number> }

export interface Column {
  key: Key
  label: string
  width: number
  number?: boolean
}

export const COLUMNS: Column[] = [
  { key: 'id', label: 'Booking', width: 116 },
  { key: 'name', label: 'Class', width: 200 },
  { key: 'day', label: 'Day', width: 132 },
  { key: 'time', label: 'Time', width: 104, number: true },
  { key: 'booked', label: 'Seats', width: 116, number: true },
  { key: 'status', label: 'Status', width: 140 },
]

const CLASSES = ['Boxing basics', 'Core and mobility', 'Evening spin', 'Kettlebells', 'Morning yoga', 'Rowing', 'Strength basics', 'Swim drills']
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** Sample data. The same seed gives the same rows on every visit. */
export function makeRows(count: number, seed = 7): Row[] {
  let state = seed
  const pick = (max: number) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return Math.floor((state / 2147483648) * max)
  }
  return Array.from({ length: count }, (_, i) => {
    const name = pick(CLASSES.length)
    const day = pick(DAYS.length)
    const half = 12 + pick(30)
    const seats = 10 + pick(5) * 5
    const booked = Math.min(seats, Math.round(seats * (0.4 + pick(80) / 100)))
    const status = booked === seats ? 'Full' : booked / seats > 0.8 ? 'Nearly full' : 'Open'
    return {
      id: `B-${String(i + 1).padStart(5, '0')}`,
      name: CLASSES[name],
      day: DAYS[day],
      time: `${String(Math.floor(half / 2)).padStart(2, '0')}:${half % 2 ? '30' : '00'}`,
      booked: `${booked} / ${seats}`,
      status,
      sort: { id: i, name, day, time: half, booked: booked / seats, status: booked === seats ? 2 : booked / seats > 0.8 ? 1 : 0 },
    }
  })
}
