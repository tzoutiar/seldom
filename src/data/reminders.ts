import therapist from '../assets/images/therapist.png'
import call from '../assets/images/call.png'
import mascara from '../assets/images/mascara.png'

export type Reminder = {
  id: string
  title: string
  image: string
  /** How often it repeats, as shown on the card */
  repeat: string
  /** When the next reminder comes (ISO date) */
  nextDate: string
  /** When it was marked done (ISO date); undefined = still open */
  doneAt?: string
}

/** Sample data until real storage exists. "Today" is pinned to May so it matches the Figma screen. */
export const TODAY = new Date('2026-05-08')

export const sampleReminders: Reminder[] = [
  { id: '1', title: 'Therapist appointment', image: therapist, repeat: 'Every year', nextDate: '2026-05-10' },
  { id: '2', title: 'Call Maryna', image: call, repeat: 'Every month', nextDate: '2026-05-12' },
  { id: '3', title: 'Repot plants', image: therapist, repeat: 'Every year', nextDate: '2026-04-12' },
  { id: '4', title: 'New mascara', image: mascara, repeat: 'Every 3 months', nextDate: '2026-04-01' },
  { id: '5', title: 'Renew car insurance', image: call, repeat: 'Every year', nextDate: '2026-05-02', doneAt: '2026-05-02' },
  { id: '6', title: 'Dentist check-up', image: therapist, repeat: 'Every 6 months', nextDate: '2026-05-05', doneAt: '2026-05-06' },
]

export function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
