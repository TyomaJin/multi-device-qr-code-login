import { Router } from 'express'
import { requireUser } from '../auth.js'
import { HttpError } from '../errors.js'
import { requireDevice } from '../store/devices.js'
import { createSession, deleteSession, findSession, keepAlive } from '../store/kioskSessions.js'

// a session a phone can still confirm
function requirePendingSession(id) {
  const session = findSession(id)
  if (!session || session.userName) throw new HttpError(410, 'This QR code has expired, scan a new one')
  return session
}

export const kioskRouter = Router()

// kiosk: is this device registered?
kioskRouter.post('/device', (req, res) => {
  res.json({ name: requireDevice(req.body).name })
})

// kiosk: start a session; id goes into the QR code, secret stays on the kiosk
kioskRouter.post('/sessions', (req, res) => {
  const { id, secret } = createSession(requireDevice(req.body).uuid)
  res.status(201).json({ id, secret })
})

// kiosk: poll until a phone approves the session
kioskRouter.post('/status', (req, res) => {
  const { id, secret } = req.body ?? {}
  const session = findSession(id)
  if (!session || session.secret !== secret) throw new HttpError(410, 'Session expired')

  keepAlive(session)
  if (!session.userName) return res.json({ name: null })

  deleteSession(id)
  console.log(`QR login on kiosk ${session.deviceUuid}`)
  res.json({ name: session.userName })
})

// kiosk: invalidate the QR code once the login screen is left
kioskRouter.post('/cancel', (req, res) => {
  const { id, secret } = req.body ?? {}
  if (findSession(id)?.secret === secret) deleteSession(id)
  res.json({ ok: true })
})

// phone: is the scanned code still usable?
kioskRouter.post('/check', (req, res) => {
  requirePendingSession(req.body?.id)
  res.json({ ok: true })
})

// phone: approve the scanned session
kioskRouter.post('/approve', requireUser, (req, res) => {
  requirePendingSession(req.body?.id).userName = req.user.name
  res.json({ ok: true })
})
