import { addMonths, todayISO, type Reminder } from './reminders'

/*
  Keyword list for predictions (no AI).
  If any keyword appears in what the person typed, its details are suggested.
  Keywords match whole words (plural -s/-es is fine); end one with * to match any word that starts with it.
  The first match wins, so put more specific rules higher.
  Add words people typed that didn't match here later ("More predictions" in the plan).
*/
type Rule = {
  keywords: string[]
  area: string
  months: number
  image?: Reminder['image']
}

const RULES: Rule[] = [
  { keywords: ['dentist', 'teeth', 'tooth', 'hygienist'], area: 'Health', months: 6, image: 'therapist' },
  { keywords: ['therapist', 'doctor', 'check-up', 'checkup', 'blood test', 'eye test', 'optician', 'vaccine', 'flu shot'], area: 'Health', months: 12, image: 'therapist' },
  { keywords: ['mascara', 'toothbrush', 'razor', 'lenses', 'contact lens'], area: 'Beauty', months: 3, image: 'mascara' },
  { keywords: ['haircut', 'hair', 'nails', 'manicure'], area: 'Beauty', months: 2, image: 'mascara' },
  { keywords: ['call', 'grandma', 'grandpa', 'mom', 'mum', 'dad', 'parents', 'friend'], area: 'Family', months: 1, image: 'call' },
  { keywords: ['birthday', 'anniversary'], area: 'Family', months: 12, image: 'call' },
  { keywords: ['boiler', 'smoke alarm', 'filter', 'chimney', 'gutter'], area: 'Home', months: 12 },
  { keywords: ['plant', 'repot', 'fertil*'], area: 'Home', months: 12, image: 'therapist' },
  { keywords: ['car', 'tyre', 'tire', 'oil change', 'insurance'], area: 'Car', months: 12 },
  { keywords: ['passport', 'visa', 'license', 'licence', 'id card'], area: 'Documents', months: 60 },
  { keywords: ['vet', 'flea', 'worming'], area: 'Pets', months: 12 },
]

/** Choices for the Area row */
export const AREAS = ['Health', 'Home', 'Family', 'Beauty', 'Car', 'Documents', 'Pets', 'Other']

/** Choices for the Repeats row, in months */
export const REPEAT_CHOICES = [1, 2, 3, 6, 12, 24, 36, 60, 120]

/** Default for anything we can't predict (her rule: once a year) */
const DEFAULT_MONTHS = 12

export type Prediction = {
  matched: boolean
  area?: string
  repeat: string
  repeatMonths: number
  nextDate: string
  image?: Reminder['image']
}

export function repeatLabel(months: number) {
  if (months === 1) return 'Every month'
  if (months === 12) return 'Every year'
  if (months % 12 === 0) return `Every ${months / 12} years`
  return `Every ${months} months`
}

/** Whole word, so "car" doesn't match "card"; "fertil*" matches "fertilise" */
function keywordPattern(keyword: string) {
  const prefix = keyword.endsWith('*')
  const word = keyword.replace('*', '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z])${word}${prefix ? '' : '(s|es)?([^a-z]|$)'}`)
}

export function predict(title: string): Prediction {
  const text = title.toLowerCase()
  const rule = RULES.find((r) => r.keywords.some((k) => keywordPattern(k).test(text)))
  const months = rule?.months ?? DEFAULT_MONTHS
  return {
    matched: Boolean(rule),
    area: rule?.area,
    repeat: repeatLabel(months),
    repeatMonths: months,
    nextDate: addMonths(todayISO(), months),
    image: rule?.image,
  }
}
