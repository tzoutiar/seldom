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
  /** When it was marked done (YYYY-MM-DD); undefined = still open */
  doneAt?: string
}

const STORAGE_KEY = 'seldom.reminders.v1'

export function todayISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Day N of this month (offset 0) or of a month before/after (offset -1, +1…) */
function dayOf(monthOffset: number, day: number) {
  const now = new Date()
  return todayISO(new Date(now.getFullYear(), now.getMonth() + monthOffset, day))
}

/** Temporary examples shown on first launch, dated around the current month */
function sampleReminders(): Reminder[] {
  return [
    { id: 's1', title: 'Therapist appointment', image: 'therapist', repeat: 'Every year', nextDate: dayOf(0, 20) },
    { id: 's2', title: 'Call Maryna', image: 'call', repeat: 'Every month', nextDate: dayOf(0, 24) },
    { id: 's3', title: 'Repot plants', image: 'therapist', repeat: 'Every year', nextDate: dayOf(-1, 12) },
    { id: 's4', title: 'New mascara', image: 'mascara', repeat: 'Every 3 months', nextDate: dayOf(-1, 1) },
    { id: 's5', title: 'Renew car insurance', image: 'call', repeat: 'Every year', nextDate: dayOf(0, 2), doneAt: dayOf(0, 2) },
    { id: 's6', title: 'Dentist check-up', image: 'therapist', repeat: 'Every 6 months', nextDate: dayOf(0, 3), doneAt: dayOf(0, 4) },
  ]
}

function load(): Reminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Reminder[]
  } catch {
    // storage unavailable or broken: fall back to samples
  }
  return sampleReminders()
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
