// Talks to the deals part of the backend. The address comes from config.js.
const API_URL = window.CONFIG?.API_URL || ''

// Thrown when the database is resting (over its monthly limit), so pages can show the calm full-page message.
export class RestingError extends Error {}

export async function callApi(path, options = {}) {
  const response = await fetch(`${API_URL}/api/deals${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  })
  const body = response.status === 204 ? null : await response.json().catch(() => null)

  if (response.status === 503 && body?.code === 'database_resting') {
    throw new RestingError(body.error)
  }
  if (!response.ok) {
    throw new Error(body?.error || 'Something went wrong. Please try again.')
  }
  return body
}
