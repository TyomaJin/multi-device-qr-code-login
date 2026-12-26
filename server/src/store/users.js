import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { config } from '../config.js'

const file = config.usersFile

const readUsers = () => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [])

function writeUsers(users) {
  // write to a temp file first so a crash cannot leave a half-written database
  writeFileSync(`${file}.tmp`, JSON.stringify(users, null, 2))
  renameSync(`${file}.tmp`, file)
}

function updateUsers(update) {
  writeUsers(readUsers().map(update))
}

export const findByBarcode = (barcode) => readUsers().find((u) => u.barcode === barcode)

export const findByToken = (token) => readUsers().find((u) => u.tokens?.includes(token))

export const addUser = (user) => writeUsers([...readUsers(), user])

export function addToken(barcode, token) {
  updateUsers((u) => (u.barcode === barcode ? { ...u, tokens: [...(u.tokens ?? []), token] } : u))
}

export function removeToken(token) {
  updateUsers((u) => (u.tokens?.includes(token) ? { ...u, tokens: u.tokens.filter((t) => t !== token) } : u))
}
