import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { test } from 'node:test'
import { sealOpenRouterKey, unsealOpenRouterKey } from '../src/openrouter-vault.ts'

test('remembered key is encrypted and scoped to the selected workspace account', async () => {
  const secret = 'example-private-secret-not-a-real-key'
  const record = await sealOpenRouterKey('local', secret, webcrypto)
  assert.equal(record.key.extractable, false)
  assert.equal(record.ciphertext instanceof ArrayBuffer, true)
  assert.equal(new TextDecoder().decode(record.ciphertext).includes(secret), false)
  assert.equal(await unsealOpenRouterKey('local', structuredClone(record), webcrypto), secret)
  await assert.rejects(unsealOpenRouterKey('another-account', record, webcrypto), /could not be read/)
  const changed = { ...record, ciphertext: record.ciphertext.slice(0) }
  new Uint8Array(changed.ciphertext)[0] ^= 1
  await assert.rejects(unsealOpenRouterKey('local', changed, webcrypto))
})
