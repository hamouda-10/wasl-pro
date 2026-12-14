const KEY = 'wasl-pro-auth'

export const DEMO_USER = { email: 'admin@wasl.pro', password: 'Wasl@2026' }

export function isAuthed() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function login(email: string, password: string) {
  const ok = email.trim().toLowerCase() === DEMO_USER.email && password === DEMO_USER.password
  if (ok) {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* noop */
    }
  }
  return ok
}

export function logout() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
}
