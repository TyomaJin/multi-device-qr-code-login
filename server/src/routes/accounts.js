import { Router } from 'express'
import { issueToken, requireUser } from '../auth.js'
import { HttpError } from '../errors.js'
import { requireDevice } from '../store/devices.js'
import { addUser, findByBarcode, removeToken } from '../store/users.js'

const isBarcode = (value) => typeof value === 'string' && /^\d{6}$/.test(value)

export const accountsRouter = Router()

accountsRouter.post('/users', (req, res) => {
  const { name, barcode } = req.body ?? {}
  const trimmed = typeof name === 'string' ? name.trim() : ''

  if (!trimmed || !isBarcode(barcode)) throw new HttpError(400, 'A name and a 6-digit code are required')
  if (findByBarcode(barcode)) throw new HttpError(409, 'This code is already taken')

  const user = { name: trimmed, barcode }
  addUser(user)
  res.status(201).json(issueToken(user))
})

// phones get a token; kiosks only learn the user's name
accountsRouter.post('/login', (req, res) => {
  const { barcode, kiosk } = req.body ?? {}
  const device = kiosk ? requireDevice(req.body) : null
  if (!isBarcode(barcode)) throw new HttpError(400, 'The code must be 6 digits')

  const user = findByBarcode(barcode)
  if (!user) throw new HttpError(404, 'User not found')
  if (!device) return res.json(issueToken(user))

  console.log(`Code login on kiosk ${device.uuid}`)
  res.json({ name: user.name })
})

accountsRouter.post('/logout', requireUser, (req, res) => {
  removeToken(req.token)
  res.json({ ok: true })
})
