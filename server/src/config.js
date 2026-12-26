import { fileURLToPath } from 'node:url'

const inServerDir = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url))

export const config = {
  host: '127.0.0.1',
  port: Number(process.env.PORT ?? 3001),
  usersFile: process.env.DB_FILE ?? inServerDir('users.json'),
  devicesFile: process.env.DEVICES_FILE ?? inServerDir('devices.json'),
}
