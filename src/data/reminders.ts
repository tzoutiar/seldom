import { useEffect, useState } from 'react'
import therapist from '../assets/images/therapist.png'
import call from '../assets/images/call.png'
import mascara from '../assets/images/mascara.png'

/** Pictures are saved by name, so stored reminders survive new app versions */
export const IMAGES = { therapist, call, mascara }

export type Reminder = {
  id: string
  title: string
  /** Key of the picture next to the title (see IMAGES); optional for now */
  image?: keyof typeof IMAGES
  /** Life area, e.g. Health */
  area?: string
  /** How often it repeats, as shown on the card */
  repeat: string
  /** Same as repeat, in months (for rolling to the next date later) */
  repeatMonths?: number
  /** Free text from the Note row */
  note?: string
  /** When the next reminder comes (YYYY-MM-DD) */
  nextDate: string
  /** Last time it was marked done (YYYY-MM-DD) */
  doneAt?: string
}

const STORAGE_KEY = 'seldom.reminders.v1'

export function todayISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function load(): Reminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    // The early example reminders had ids s1–s6: drop them for good
    if (raw) return (JSON.parse(raw) as Reminder[]).filter((r) => !/^s\d$/.test(r.id))
  } catch {
    // storage unavailable or broken: start empty
  }
  return []
}

/** All reminders, saved on this device (browser storage) after every change */
export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders))
    } catch {
      // ignore: private mode or storage full
    }
  }, [reminders])

  return [reminders, setReminders] as const
}

export function newId() {
  return `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function formatShortDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** "May 19", or "Nov 19, 2027" when it isn't this year */
export function formatDate(iso: string) {
  const sameYear = iso.slice(0, 4) === String(new Date().getFullYear())
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export function addMonths(iso: string, months: number) {
  const d = new Date(`${iso}T12:00:00`)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + months)
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(day, lastDay))
  return todayISO(d)
}

/** Months between reminders; older saves only kept the label ("Every 3 months") */
export function monthsOf(r: Reminder) {
  if (r.repeatMonths) return r.repeatMonths
  if (/month$/i.test(r.repeat)) return 1
  if (/^every year$/i.test(r.repeat)) return 12
  const n = Number(r.repeat.match(/\d+/)?.[0] ?? 12)
  return /year/i.test(r.repeat) ? n * 12 : n
}

/** Mark done: remember today, and move the reminder to its next time in the future */
export function completeReminder(r: Reminder): Reminder {
  const months = monthsOf(r)
  const today = todayISO()
  let next = addMonths(r.nextDate, months)
  while (next <= today) next = addMonths(next, months)
  return { ...r, doneAt: today, nextDate: next }
}
