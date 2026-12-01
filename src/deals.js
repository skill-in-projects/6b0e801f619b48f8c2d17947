// Shared look-up tables and formatting for the deal pages.
export const TAGS = {
  genuine: { icon: '🟢', color: '#1f7a4d' },
  good: { icon: '🟡', color: '#b7860b' },
  small: { icon: '⚪', color: '#8a8a8a' },
  none: { icon: '⚪', color: '#8a8a8a' },
  unknown: { icon: '❔', color: '#4b5563' },
  fake: { icon: '🔴', color: '#b91c1c' },
}

// Best deals first, then the cheapest landed cost within the same rating.
export const RATING_ORDER = ['genuine', 'good', 'small', 'none', 'unknown']

export function formatPrice(value, currency) {
  return `${currency}${Number(value).toFixed(2)}`
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
}

export function formatDay(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { dateStyle: 'medium' })
}
