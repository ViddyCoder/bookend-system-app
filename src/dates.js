// Month and day handling for Date Mode. Months and days are the strings typed
// into the inputs ('' while empty).

// February has 29 days, so Feb 29 can be encoded.
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Days in a month (1-12); Feb counts as 29. */
export const daysInMonth = month => DAYS_IN_MONTH[month - 1]

export const isValidMonth = month => Number(month) >= 1 && Number(month) <= 12

/** Whether month and day make a real date (Feb 29 included). */
export function isValidDate(month, day) {
  return isValidMonth(month) && Number(day) >= 1 && Number(day) <= daysInMonth(Number(month))
}

/** Whether v can be typed in the month box: 1-12, or "0" on the way to "05". */
export const isMonthInput = v => v === '' || v === '0' || (v !== '00' && isValidMonth(v))

/**
 * Whether v can be typed in the day box for this month: a valid day, or
 * "0" on the way to "05". With no month yet, any day up to 31.
 */
export function isDayInput(v, month) {
  if (v === '' || v === '0') return true
  const max = isValidMonth(month) ? daysInMonth(Number(month)) : 31
  return Number(v) >= 1 && Number(v) <= max
}

/** The day, lowered to the month's last day if it's past it (31 -> 29 for Feb). */
export function clampDay(day, month) {
  if (day === '' || !isValidMonth(month)) return day
  const max = daysInMonth(Number(month))
  return Number(day) > max ? String(max) : day
}

/**
 * Moves the date one day forward (delta 1) or back (delta -1), rolling into
 * the next or previous month and wrapping Dec 31 <-> Jan 1. Returns
 * { month, day } with the day as two digits.
 * Empty or partial input: + starts on the 1st, - on the last day of the month
 * (Jan 1 / Dec 31 when there's no month yet).
 */
export function stepDate(month, day, delta) {
  if (!isValidMonth(month)) return delta > 0 ? format(1, 1) : format(12, 31)
  let m = Number(month)
  if (!(Number(day) >= 1)) return format(m, delta > 0 ? 1 : daysInMonth(m))
  let d = Math.min(Number(day), daysInMonth(m)) + delta
  if (d > daysInMonth(m)) {
    m = (m % 12) + 1
    d = 1
  } else if (d < 1) {
    m = ((m + 10) % 12) + 1
    d = daysInMonth(m)
  }
  return format(m, d)
}

const format = (month, day) => ({ month: String(month), day: String(day).padStart(2, '0') })
