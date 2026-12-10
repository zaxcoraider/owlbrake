// Run: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isNewer, parseVersion, plainNotes, releaseFromGitHub } from './version.ts'

test('parseVersion', () => {
  assert.deepEqual(parseVersion('v0.1.2'), [0, 1, 2])
  assert.deepEqual(parseVersion('1.10.0-beta'), [1, 10, 0])
})

test('isNewer compares numbers, not text', () => {
  assert.equal(isNewer('v0.1.10', '0.1.9'), true)
  assert.equal(isNewer('0.1.2', '0.1.2'), false)
  assert.equal(isNewer('0.1.1', '0.1.2'), false)
  assert.equal(isNewer('0.2', '0.1.9'), true)
})

test('plainNotes strips markdown', () => {
  assert.equal(plainNotes('## New\n- **Bold** [link](https://x)\n- `code`'), 'New\n• Bold link\n• code')
})

test('releaseFromGitHub picks the apk and skips drafts', () => {
  const r = {
    assets: [
      { browser_download_url: 'https://x/notes.txt', name: 'notes.txt', size: 1 },
      { browser_download_url: 'https://x/owlbrake.apk', name: 'owlbrake.apk', size: 85 },
    ],
    body: ' Fixes ',
    tag_name: 'v0.1.3',
  }
  assert.deepEqual(releaseFromGitHub(r), {
    apkUrl: 'https://x/owlbrake.apk',
    notes: 'Fixes',
    sizeBytes: 85,
    version: '0.1.3',
  })
  assert.equal(releaseFromGitHub({ ...r, draft: true }), null)
  assert.equal(releaseFromGitHub({ ...r, assets: [] }), null)
})
