import assert from 'node:assert/strict'
import { test } from 'node:test'

import { friendlyWalletError } from './friendly-wallet-error.ts'

test('wallet cancel becomes a plain sentence', () => {
  assert.match(friendlyWalletError(new Error('User declined the request')), /cancelled/)
  assert.match(friendlyWalletError({ message: 'ERROR_AUTHORIZATION_FAILED' }), /cancelled/)
  // Seen 9 Dec on Fake Wallet when the user taps Decline on connect
  assert.match(friendlyWalletError(new Error('-1/authorization request failed')), /cancelled/)
})

test('fee and network errors', () => {
  assert.match(
    friendlyWalletError(new Error('Attempt to debit an account but found no record of a prior credit.')),
    /SOL/,
  )
  assert.match(friendlyWalletError(new Error('Blockhash not found')), /expired/)
})

test('unknown errors pass through', () => {
  assert.equal(friendlyWalletError(new Error('weird')), 'weird')
})
