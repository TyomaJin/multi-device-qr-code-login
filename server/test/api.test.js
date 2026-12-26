import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const KIOSK = { deviceUuid: 'test-kiosk', mode: 'kiosk' }
const CAMERA = { deviceUuid: 'test-camera', mode: 'camera' }
const DEVICES = [
  { uuid: KIOSK.deviceUuid, name: 'Kiosk', mode: 'kiosk' },
  { uuid: CAMERA.deviceUuid, name: 'Camera', mode: 'camera' },
]

let dir
let server
let base

async function freePort() {
  const probe = createServer().listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const { port } = probe.address()
  probe.close()
  return port
}

async function post(path, body, token) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => null) }
}

before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'qrauth-'))
  writeFileSync(join(dir, 'devices.json'), JSON.stringify(DEVICES))
  const port = await freePort()
  base = `http://127.0.0.1:${port}`
  server = spawn(process.execPath, [fileURLToPath(new URL('../src/index.js', import.meta.url))], {
    env: {
      ...process.env,
      PORT: port,
      DB_FILE: join(dir, 'users.json'),
      DEVICES_FILE: join(dir, 'devices.json'),
    },
  })
  await once(server.stdout, 'data')
})

after(async () => {
  server.kill()
  await once(server, 'exit')
  rmSync(dir, { recursive: true, force: true })
})

describe('accounts', () => {
  it('registers, logs in and logs out', async () => {
    const created = await post('/api/users', { name: ' Ann ', barcode: '111111' })
    assert.equal(created.status, 201)
    assert.equal(created.body.name, 'Ann')

    const login = await post('/api/login', { barcode: '111111' })
    assert.equal(login.status, 200)
    assert.notEqual(login.body.token, created.body.token)

    assert.equal((await post('/api/logout', {}, login.body.token)).status, 200)
    assert.equal((await post('/api/logout', {}, login.body.token)).status, 401)
    assert.equal((await post('/api/logout', {}, created.body.token)).status, 200)
  })

  it('rejects bad input', async () => {
    await post('/api/users', { name: 'Bob', barcode: '222222' })
    assert.equal((await post('/api/users', { name: 'Eve', barcode: '222222' })).status, 409)
    assert.equal((await post('/api/users', { name: ' ', barcode: '333333' })).status, 400)
    assert.equal((await post('/api/users', { name: 'Eve', barcode: '12' })).status, 400)
    assert.equal((await post('/api/login', { barcode: 'abcdef' })).status, 400)
    assert.equal((await post('/api/login', { barcode: '999999' })).status, 404)
    assert.equal((await post('/api/login', '{broken')).status, 400)
    assert.equal((await post('/api/logout', {})).status, 401)
  })
})

describe('kiosk', () => {
  it('accepts a device only in its registered mode', async () => {
    assert.deepEqual((await post('/api/kiosk/device', KIOSK)).body, { name: 'Kiosk' })
    assert.deepEqual((await post('/api/kiosk/device', CAMERA)).body, { name: 'Camera' })
    for (const bad of [{ ...KIOSK, mode: 'camera' }, { deviceUuid: 'nope', mode: 'kiosk' }, {}]) {
      assert.equal((await post('/api/kiosk/device', bad)).status, 403)
      assert.equal((await post('/api/kiosk/sessions', bad)).status, 403)
      assert.equal((await post('/api/login', { ...bad, kiosk: true, barcode: '111111' })).status, 403)
    }
  })

  it('logs in by code without creating a token', async () => {
    await post('/api/users', { name: 'Code', barcode: '444444' })
    const res = await post('/api/login', { ...KIOSK, kiosk: true, barcode: '444444' })
    assert.deepEqual(res.body, { name: 'Code' })
  })

  it('logs in by QR after a phone approves', async () => {
    const { body: user } = await post('/api/users', { name: 'Phone', barcode: '555555' })
    const { status, body: session } = await post('/api/kiosk/sessions', KIOSK)
    assert.equal(status, 201)
    const { id } = session

    assert.deepEqual((await post('/api/kiosk/status', session)).body, { name: null })
    assert.equal((await post('/api/kiosk/status', { id, secret: 'wrong' })).status, 410)
    assert.equal((await post('/api/kiosk/check', { id })).status, 200)
    assert.equal((await post('/api/kiosk/approve', { id })).status, 401)
    assert.equal((await post('/api/kiosk/approve', { id }, user.token)).status, 200)
    assert.equal((await post('/api/kiosk/approve', { id }, user.token)).status, 410)
    assert.equal((await post('/api/kiosk/check', { id })).status, 410)
    assert.deepEqual((await post('/api/kiosk/status', session)).body, { name: 'Phone' })
    assert.equal((await post('/api/kiosk/status', session)).status, 410)
  })

  it('cancels a session only with its secret', async () => {
    const { body: session } = await post('/api/kiosk/sessions', KIOSK)
    await post('/api/kiosk/cancel', { id: session.id, secret: 'wrong' })
    assert.equal((await post('/api/kiosk/check', session)).status, 200)
    await post('/api/kiosk/cancel', session)
    assert.equal((await post('/api/kiosk/check', session)).status, 410)
  })
})
