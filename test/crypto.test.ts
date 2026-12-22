import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stelegraphyEncrypt, stelegraphyDecrypt } from '../src/lib/crypto.js'

const RUNES = /^[ᚠ-ᛸ᛫]*$/

test('a message comes back through the same key', () => {
  const key = 'correct horse battery staple'
  const text = 'Attack at dawn.'
  assert.equal(stelegraphyDecrypt(stelegraphyEncrypt(text, key), key), text)
})

test('anything outside ASCII survives the round trip', () => {
  const text = 'Halo dunia — ᚠᚢᚦ — 日本語 — 🜍🗝️'
  assert.equal(stelegraphyDecrypt(stelegraphyEncrypt(text, 'kunci'), 'kunci'), text)
})

test('a key outside ASCII does not break Base64', () => {
  // The key byte is masked to 8 bits for exactly this: an unmasked emoji key
  // pushed a character past 255 and btoa threw.
  const out = stelegraphyEncrypt('hello', '🔑')
  assert.match(out, RUNES)
  assert.equal(stelegraphyDecrypt(out, '🔑'), 'hello')
})

test('the ciphertext is runes and nothing else', () => {
  assert.match(stelegraphyEncrypt('The quick brown fox. 12345!', 'k'), RUNES)
})

test('the wrong key is refused, also when it would decode to something', () => {
  const runes = stelegraphyEncrypt('The boat leaves the harbour at six.', 'rune')
  for (const wrong of ['wrong', 'Rune', 'runes', 'run', 'tune', '']) {
    assert.throws(() => stelegraphyDecrypt(runes, wrong), `the key "${wrong}" gives a message`)
  }
})

test('an empty key falls back to the default rather than dividing by zero', () => {
  assert.equal(stelegraphyEncrypt('hello', ''), stelegraphyEncrypt('hello', 'stele'))
})

/** Written by version 0.2.0. The three together use all 64 runes and the padding mark. */
const WRITTEN_BEFORE = [
  {
    text: 'Bring the map, two lamps & the blue key!',
    key: 'πύργος',
    runes: 'ᛀᛋᛞᛈᛗᚽᛃᛇᛜᛏᛖᛕᛖᛝᛋᛇᛜᛏᛖᛌᛔᛌᛟᛇᛜᛈᛛᛄᛀᚸᛞᛖᛍᛚᚫᛄᛀᚸᛞᛎᛈᚺᚢᛑᛐᚩᛋᛐᛜᚮᛃᛓᛁᚹᛋᛐᛜᚫᛆᛉᛕᛉᛋᛐᛜᚪᛞᛍᛑᛍᛋᛇᛜᛏᛖᛊᛕᛌᚻᛃ',
  },
  {
    text: 'The stone still stands: 100% dry?',
    key: '🔑',
    runes: 'ᚺᚷᛅᚸᚭᚠᛜᛁᚳᛆᚵᚲᚿᛕᛀᛔᚣᛒᚥᚮᚹᚵᚱᛝᚴᚳᚰᚯᚨᚴᛙᛅᚷᚧᛝᚹᚸᛁᛀᛂᚿᚣᚰᚯᚨᚰᛐᛁᚣᚳᚰᚯᚩᚡᛀᛃᚣᚷᚵᚯᚺᚡᛀᛂᚾᛐ᛫᛫',
  },
  {
    text: 'Sampai jumpa besok pagi.',
    key: 'correct horse battery staple',
    runes: 'ᚬᚠᛘᚿᚠᛀᚰᚪᚴᚱᚩᚸᚡᚰᚼᚾᚥᚴᚥᚧᚴᛔᚰᚶᚠᚠᚤᚶᚲᛕᚹᚦᚴᚰᚠᚭᚠᛀᛉᚡ',
  },
]

test('runes written by an earlier version still decode, and are written the same way', () => {
  for (const { text, key, runes } of WRITTEN_BEFORE) {
    assert.equal(stelegraphyDecrypt(runes, key), text)
    assert.equal(stelegraphyEncrypt(text, key), runes)
  }
  assert.equal(new Set(WRITTEN_BEFORE.flatMap(({ runes }) => Array.from(runes))).size, 65)
})

test('empty input stays empty in both directions', () => {
  assert.equal(stelegraphyEncrypt('', 'k'), '')
  assert.equal(stelegraphyDecrypt('', 'k'), '')
})

test('input that is not runes is refused', () => {
  assert.throws(() => stelegraphyDecrypt('not runes at all', 'k'))
})

test('runes come back out of a message that broke the line', () => {
  const runes = stelegraphyEncrypt('Attack at dawn.', 'k')
  // With a non-breaking space at the end, because atob drops the ordinary kind only.
  const pasted = ` ${runes.slice(0, 9)}\n${runes.slice(9)}\n\u00a0`
  assert.equal(stelegraphyDecrypt(pasted, 'k'), 'Attack at dawn.')
})

test('half a character is refused', () => {
  assert.throws(() => stelegraphyEncrypt('\ud83d', 'k'), URIError)
})
