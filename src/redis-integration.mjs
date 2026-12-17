// Optional integration test. Only a private, disposable Unix socket is used.
import { spawn, execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { setTimeout as delay } from 'node:timers/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import test from 'node:test'
import { redisLedger } from './server/redis.mjs'
import { LIMIT } from './server/budget.mjs'

test('Redis serializes the last reservation, protects refunds, and allows repeated calls within the budget', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'forest-'))
  const socket = join(directory, 'test.sock')
  const server = spawn(
    'redis-server',
    [
      '--port',
      '0',
      '--unixsocket',
      socket,
      '--unixsocketperm',
      '700',
      '--save',
      '',
      '--appendonly',
      'no',
    ],
    { cwd: directory, stdio: 'ignore' },
  )
  const done = once(server, 'close')
  t.after(async () => {
    server.kill()
    await done
    await rm(directory, { recursive: true, force: true })
  })
  const command = async (...args) =>
    (await promisify(execFile)('redis-cli', ['-s', socket, '--raw', ...args.map(String)])).stdout.trim()
  for (let i = 0; i < 60; i++) {
    try {
      if ((await command('PING')) === 'PONG') break
    } catch {
      await delay(25)
    }
  }
  const db = 'forest:{counsel}:budget'
  const ledger = () =>
    redisLedger(
      { KV_REST_API_URL: 'https://test.upstash.io', KV_REST_API_TOKEN: 'unused' },
      async (_, init) => Response.json({ result: await command(...JSON.parse(init.body)) }),
    )
  const spent = async () => Number(await command('HGET', db, 'spent'))
  assert.equal(await ledger().reserve(100), 'CONFIG')
  await command('HSETNX', db, 'spent', LIMIT - 100)
  const clients = Array.from({ length: 12 }, ledger)
  const results = await Promise.all(clients.map((client) => client.reserve(100)))
  assert.equal(results.filter((r) => r === null).length, 1)
  assert.equal(results.filter((r) => r === 'BUDGET').length, 11)
  assert.equal(await spent(), LIMIT)
  const first = clients[results.indexOf(null)]
  await first.settle(100, 40)
  await assert.rejects(first.settle(100, 40))
  assert.equal(await spent(), LIMIT - 60)
  assert.equal(await ledger().reserve(61), 'BUDGET')
  await command('HSET', db, 'spent', 0)
  for (let batch = 0; batch < 6; batch++) {
    const results = await Promise.all(Array.from({ length: 20 }, () => ledger().reserve(50)))
    assert.ok(results.every((r) => r === null))
  }
  assert.equal(await spent(), 120 * 50)
  const pending = ledger(),
    changed = ledger()
  assert.equal(await pending.reserve(100), null)
  assert.equal(await changed.reserve(100), null)
  await assert.rejects(changed.settle(100, 'halt'))
  await assert.rejects(pending.settle(100, 1))
  assert.equal(await spent(), LIMIT)
  assert.equal(await ledger().reserve(1), 'BUDGET')
  assert.equal(await command('TTL', db), '-1')
})
