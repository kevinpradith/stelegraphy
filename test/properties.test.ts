/**
 * What has to hold for every message and every key, tried on ones nobody
 * picked. crypto.test.ts covers the cases somebody thought of. fast-check makes
 * up the inputs here, and shrinks one that breaks a rule to the smallest that
 * does. A failure prints the seed and path that repeat it.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as fc from 'fast-check'
import { stelegraphyDecrypt, stelegraphyEncrypt } from '../src/lib/crypto.js'

/** Up to 200 characters, and not only the short ones fast-check prefers. */
const text = (unit: fc.StringConstraints['unit']) =>
  fc.string({ unit, maxLength: 200, size: 'max' })

/** Any text: a keyboard's characters, or every character Unicode has room for. */
const anyText = fc.oneof(text('grapheme-ascii'), text('binary'))

/** Also cuts characters in two, which a paste out of a broken program can do. */
const brokenText = text(fc.nat({ max: 0xffff }).map((unit) => String.fromCharCode(unit)))

test('every message comes back through the key it went in with', async () => {
  await fc.assert(
    fc.property(anyText, fc.oneof(anyText, brokenText), (text, key) => {
      assert.equal(stelegraphyDecrypt(stelegraphyEncrypt(text, key), key), text)
    }),
  )
})

test('what comes out is runes, four for every three bytes that went in', async () => {
  await fc.assert(
    fc.property(anyText, anyText, (text, key) => {
      const out = stelegraphyEncrypt(text, key)
      assert.match(out, /^[ᚠ-ᛟ]*᛫{0,2}$/)
      assert.equal(out.length, Math.ceil(encodeURIComponent(text).length / 3) * 4)
    }),
  )
})

test('another key gives nothing, or what it would have written as the same runes', async () => {
  await fc.assert(
    fc.property(anyText, anyText, anyText, (text, key, other) => {
      const runes = stelegraphyEncrypt(text, key)
      let message
      try {
        message = stelegraphyDecrypt(runes, other)
      } catch {
        return
      }
      assert.equal(stelegraphyEncrypt(message, other), runes)
    }),
    { numRuns: 1000 },
  )
})
