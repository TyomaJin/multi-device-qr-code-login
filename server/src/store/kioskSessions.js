import { randomUUID } from 'node:crypto'

// a QR code has no lifetime of its own: it is dropped only when its kiosk stops polling.
// Kept above a minute because browsers slow down timers in background tabs.
const ABANDONED_MS = 120_000

// kept in memory: id -> { id, secret, deviceUuid, expiresAt, userName }
const sessions = new Map()

const expiry = () => Date.now() + ABANDONED_MS

export function findSession(id) {
  const session = sessions.get(id)
  if (session && session.expiresAt > Date.now()) return session
  sessions.delete(id)
}

export function createSession(deviceUuid) {
  for (const id of sessions.keys()) findSession(id)

  const session = { id: randomUUID(), secret: randomUUID(), deviceUuid, expiresAt: expiry(), userName: null }
  sessions.set(session.id, session)
  return session
}

export const keepAlive = (session) => {
  session.expiresAt = expiry()
}

export const deleteSession = (id) => sessions.delete(id)
