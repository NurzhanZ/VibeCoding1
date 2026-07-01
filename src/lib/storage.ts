import type { MeetingSession } from '../types'

const SESSIONS_KEY = 'meetingscribe.sessions'
const ADMIN_AUTH_KEY = 'meetingscribe.admin.auth'

export const ADMIN_CREDENTIALS = {
  login: 'admin',
  password: 'admin123',
}

export function loadSessions(): MeetingSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as MeetingSession[]
  } catch {
    return []
  }
}

export function saveSession(session: MeetingSession): void {
  const sessions = loadSessions()
  sessions.unshift(session)
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions))
}

export function deleteSession(id: string): void {
  const sessions = loadSessions().filter((s) => s.id !== id)
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions))
}

export function clearAllSessions(): void {
  localStorage.removeItem(SESSIONS_KEY)
}

export function isAdminAuthenticated(): boolean {
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === '1'
}

export function setAdminAuthenticated(value: boolean): void {
  if (value) sessionStorage.setItem(ADMIN_AUTH_KEY, '1')
  else sessionStorage.removeItem(ADMIN_AUTH_KEY)
}
