import { randomUUID } from 'node:crypto'
import { HttpError } from './errors.js'
import { addToken, findByToken } from './store/users.js'

export function issueToken({ name, barcode }) {
  const token = randomUUID()
  addToken(barcode, token)
  return { name, token }
}

export function requireUser(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '')
  const user = token && findByToken(token)
  if (!user) throw new HttpError(401, 'Please sign in again')
  req.user = user
  req.token = token
  next()
}
