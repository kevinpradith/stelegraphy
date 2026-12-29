/**
 * The attacks of docs/cipher.md, carried out. They are given the runes and never
 * the key, so the document cannot say more than what happens here.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stelegraphyEncrypt } from '../src/lib/crypto.js'

const MESSAGE =
  'When winter came the harbour froze from side to side, and the boats lay in the ice like stones.'

/** Undoes phases 4 and 3, which takes no key. What is left is what phase 2 wrote. */
function maskedBytes(runes: string): number[] {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const base64 = Array.from(runes, (rune) => alphabet[rune.charCodeAt(0) - 0x16a0] ?? '=')
  return [...Buffer.from(base64.join(''), 'base64')]
}

/** What a byte is worth as a character of phase 1: most of them are common, some cannot be. */
const WORTH = Array.from({ length: 256 }, (_, byte) => {
  const char = String.fromCharCode(byte)
  if (!/[\w\-.!~*'()%]/.test(char)) return -5
  return '%20etaoinshr'.includes(char) ? 1 : 0
})

/** The byte that makes the most of a column that was masked with a single one. */
function solveColumn(column: number[]) {
  let best = { score: -Infinity, byte: 0 }
  for (let byte = 0; byte < 256; byte++) {
    const score = column.reduce((sum, masked) => sum + WORTH[masked ^ byte], 0)
    if (score > best.score) best = { score, byte }
  }
  return best
}

/** Solves the columns of every length a key may have, and keeps the best. */
function recoverKey(bytes: number[]): string {
  let best = { score: -Infinity, key: '' }
  for (let length = 1; length <= 16; length++) {
    const columns = Array.from({ length }, (_, start) =>
      solveColumn(bytes.filter((_, i) => i % length === start)),
    )
    // Any text fits a longer key a little better, so each byte of it costs something.
    const score = columns.reduce((sum, column) => sum + column.score - 2, 0)
    const key = String.fromCharCode(...columns.map((column) => column.byte))
    if (score > best.score) best = { score, key }
  }
  return best.key
}

test('a guessed beginning gives the key', () => {
  const bytes = maskedBytes(stelegraphyEncrypt('Meet me at dawn', 'rune'))
  const guess = Buffer.from(encodeURIComponent('Meet me'))
  assert.equal(String.fromCharCode(...guess.map((byte, i) => byte ^ bytes[i])), 'runeruner')
})

test('a sentence gives the key without a guess', () => {
  for (const key of ['rune', 'winter', 'stonecut']) {
    assert.equal(recoverKey(maskedBytes(stelegraphyEncrypt(MESSAGE, key))), key)
  }
})

test('trying every key of four letters finds the right one', () => {
  const bytes = maskedBytes(stelegraphyEncrypt(MESSAGE, 'rune'))
  const pairs = Array.from({ length: 26 * 26 }, (_, i) =>
    String.fromCharCode(97 + Math.floor(i / 26), 97 + (i % 26)),
  )
  let best = { score: -Infinity, key: '' }
  for (const key of pairs.flatMap((start) => pairs.map((end) => start + end))) {
    const score = bytes.reduce(
      (sum, byte, i) => sum + WORTH[byte ^ key.charCodeAt(i % key.length)],
      0,
    )
    if (score > best.score) best = { score, key }
  }
  assert.equal(best.key, 'rune')
})
