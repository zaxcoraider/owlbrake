import assert from 'node:assert/strict'
import { test } from 'node:test'

import { brakeVerdict, extractAddress, type BrakeInput } from './brake.ts'

const MINT = '7jHGjfwer6d7eMjvPuHJdxpRxsQk7TDZ7BxVyHEFpump'

test('extractAddress: plain, links, junk', () => {
  assert.equal(extractAddress(`  ${MINT}\n`), MINT)
  assert.equal(extractAddress(`https://pump.fun/coin/${MINT}`), MINT)
  assert.equal(extractAddress(`https://www.geckoterminal.com/solana/pools/${MINT}?utm=x`), MINT)
  assert.equal(extractAddress(`solana:${MINT}?amount=1&label=Shop`), MINT) // Solana Pay QR
  assert.equal(extractAddress(`solana:9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM?amount=1&spl-token=${MINT}`), MINT)
  assert.equal(extractAddress('hello world'), null)
  assert.equal(extractAddress('order 12345 abc'), null)
})

const calm: BrakeInput = {
  hour: 14,
  isTiny: false,
  record: { lateNight: null, tiny: null },
  risk: { flags: [], level: 'low' },
  tilt: { reasons: [], score: 10 },
}

test('calm trader, clean token: clear', () => {
  const b = brakeVerdict(calm)
  assert.equal(b.verdict, 'clear')
  assert.deepEqual(b.you, [])
})

test('risky token alone: slow down, not brake', () => {
  assert.equal(brakeVerdict({ ...calm, risk: { flags: [], level: 'high' } }).verdict, 'slow')
})

test('risky token + tilting at 2am: brake, with personal reasons', () => {
  const b = brakeVerdict({
    ...calm,
    hour: 2,
    isTiny: true,
    record: { lateNight: { avg: -40, n: 12, rest: 5 }, tiny: { avg: -25, n: 9, rest: 3 } },
    risk: { flags: [], level: 'medium' },
    tilt: { reasons: ['2 losing sells (−$120) in the last 2h'], score: 75 },
  })
  assert.equal(b.verdict, 'brake')
  assert.equal(b.you.length, 3)
  assert.match(b.you[0], /tilting \(75\/100\): 2 losing sells/)
  assert.match(b.you[1], /2am.*−\$40\.00/)
  assert.match(b.you[2], /tiny tokens.*−\$25\.00/)
})

test('honeypot always brakes', () => {
  const b = brakeVerdict({ ...calm, risk: { flags: [{ id: 'honeypot', level: 'high', text: '' }], level: 'high' } })
  assert.equal(b.verdict, 'brake')
  assert.match(b.line, /honeypot/)
})

test('a good record on tiny tokens is not held against you', () => {
  const b = brakeVerdict({ ...calm, isTiny: true, record: { lateNight: null, tiny: { avg: 10, n: 9, rest: 3 } } })
  assert.equal(b.verdict, 'clear')
})
