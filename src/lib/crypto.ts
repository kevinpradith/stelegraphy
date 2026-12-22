/**
 * The Stèlegraphy cipher.
 *
 * Four deterministic phases, each reversible on its own:
 *
 *   1. Serialization        plaintext -> URI-safe UTF-8, so any codepoint survives
 *   2. XOR masking          every byte XORed against a repeating Master Key
 *   3. Base64 normalization arbitrary bytes -> a known 64-character alphabet
 *   4. Runic translation    those 64 characters -> 64 Elder Futhark runes
 *
 * Phase 2 is a Vigenere cipher over bytes and phases 3 and 4 are public
 * encodings, so this obscures text rather than protecting it. See docs/cipher.md
 * for how it is broken and README.md for what that means. It is a toy.
 */

/** Base64's 64 characters and the '=' it pads with, and the rune for each of the 65. */
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='
const RUNES = 'ᚠᚡᚢᚣᚤᚥᚦᚧᚨᚩᚪᚫᚬᚭᚮᚯᚰᚱᚲᚳᚴᚵᚶᚷᚸᚹᚺᚻᚼᚽᚾᚿᛀᛁᛂᛃᛄᛅᛆᛇᛈᛉᛊᛋᛌᛍᛎᛏᛐᛑᛒᛓᛔᛕᛖᛗᛘᛙᛚᛛᛜᛝᛞᛟ᛫'

/** Used when the key box is left empty, so the app still round-trips. */
const DEFAULT_KEY = 'stele'

/** Writes each character of one alphabet as its twin in the other, and leaves the rest alone. */
function translate(text: string, from: string, to: string): string {
  return Array.from(text, (char) => to[from.indexOf(char)] ?? char).join('')
}

/**
 * XOR each character against the key, cycling the key. Its own inverse, which is
 * the whole reason one function serves both directions.
 *
 * The key byte is masked to 8 bits: a key holding a character above U+00FF would
 * otherwise push the result past 255, and btoa refuses anything wider than a byte.
 * Masking costs nothing here because the input is URI-encoded and so already ASCII.
 */
function xorWithKey(text: string, key: string): string {
  const mask = key || DEFAULT_KEY
  return Array.from(text, (char, i) =>
    String.fromCharCode(char.charCodeAt(0) ^ (mask.charCodeAt(i % mask.length) & 0xff)),
  ).join('')
}

/** Throws when a character is cut in half, which is the one thing that has no UTF-8. */
export function stelegraphyEncrypt(text: string, key: string): string {
  return translate(btoa(xorWithKey(encodeURIComponent(text), key)), BASE64, RUNES)
}

/** Throws when no message comes out: the key is a different one, or the input is damaged. */
export function stelegraphyDecrypt(runes: string, key: string): string {
  const serialized = xorWithKey(atob(translate(runes.trim(), RUNES, BASE64)), key)
  const text = decodeURIComponent(serialized)
  // A wrong key often decodes all the same. What it leaves is not what phase 1
  // writes, though: a space, for one, would have been %20.
  if (encodeURIComponent(text) !== serialized) throw new RangeError('Not a serialized message')
  return text
}
