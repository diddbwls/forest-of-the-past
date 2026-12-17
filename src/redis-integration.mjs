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
import { DAILY_CALLS, LIMIT } from './server/budget.mjs'

test('Redis serializes the last reservation, protects refunds, and shares rate limits', async (t) => {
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
  assert.equal(await ledger().reserve('one', 100), 'CONFIG')
  await command('HSETNX', db, 'spent', LIMIT - 100)
  const clients = Array.from({ length: 12 }, ledger)
  const results = await Promise.all(clients.map((client, i) => client.reserve('test' + i, 100)))
  assert.equal(results.filter((r) => r === null).length, 1)
  assert.equal(results.filter((r) => r === 'BUDGET').length, 11)
  assert.equal(await spent(), LIMIT)
  const first = clients[results.indexOf(null)]
  await first.settle(100, 40)
  await assert.rejects(first.settle(100, 40))
  assert.equal(await spent(), LIMIT - 60)
  assert.equal(await ledger().reserve('test2', 61), 'BUDGET')
  await command('HSET', db, 'spent', 0)
  const concurrent = await Promise.all(
    Array.from({ length: DAILY_CALLS + 2 }, () => ledger().reserve('same', 50)),
  )
  assert.equal(concurrent.filter((r) => r === null).length, DAILY_CALLS)
  assert.equal(concurrent.filter((r) => r === 'RATE_LIMIT').length, 2)
  const pending = ledger(),
    changed = ledger()
  assert.equal(await pending.reserve('earlier', 100), null)
  assert.equal(await changed.reserve('later', 100), null)
  await assert.rejects(changed.settle(100, 'halt'))
  await assert.rejects(pending.settle(100, 1))
  assert.equal(await spent(), LIMIT)
  assert.equal(await ledger().reserve('another', 1), 'BUDGET')
  assert.equal(await command('TTL', db), '-1')
})
