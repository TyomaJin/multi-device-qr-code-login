import { readFileSync } from 'node:fs'
import { config } from '../config.js'
import { HttpError } from '../errors.js'

// read on every call, so kiosks can be added or removed without a restart
const readDevices = () => JSON.parse(readFileSync(config.devicesFile, 'utf8'))

// a device is accepted only in the mode it is registered for
export function requireDevice({ deviceUuid, mode } = {}) {
  const device = readDevices().find((d) => d.uuid === deviceUuid && d.mode === mode)
  if (!device) throw new HttpError(403, 'Unknown kiosk')
  return device
}
