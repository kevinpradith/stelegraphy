# The Stèlegraphy cipher

What the transform does, exactly, and what it costs an attacker to undo it
without the key. The short answer to the second question is: a few milliseconds.
[`test/attacks.test.ts`](../test/attacks.test.ts) carries out the attacks below, so
this page cannot claim more than what happens there.

## The transform

Four phases, in [`src/lib/crypto.ts`](../src/lib/crypto.ts). Only the second one
uses the key.

### Phase 1: serialization

`encodeURIComponent(plaintext)`. Every character outside a small set of ASCII ones
becomes the `%XX` escapes of its UTF-8 bytes, so what enters phase 2 is ASCII
whatever went in: emoji, Japanese, combining marks, all of it. `btoa` in phase 3
needs that, because it takes only characters from U+0000 to U+00FF.

The result holds nothing but 72 characters: letters, digits, `-_.!~*'()` and `%`.
Every attack below makes use of that.

### Phase 2: XOR masking

```ts
out[i] = in[i] ^ (key[i % key.length] & 0xff)
```

The key repeats over the text. XOR is its own inverse, so this one function serves
both directions.

The `& 0xff` masks each character of the key to eight bits. Without it a key with a
character above U+00FF pushes the result past 255, and `btoa` throws. An empty key
falls back to `stele`, because `i % 0` is `NaN`.

### Phase 3: Base64

`btoa`. Bytes in, the standard 64-character alphabet out, `=` as padding. No key, no
choice, no secret.

### Phase 4: runes

A fixed table from the 64 Base64 characters onto the first 64 runes of Unicode,
U+16A0 to U+16DF, in order. They belong to several alphabets: the Elder Futhark has
only 24 of them, and the others are Anglo-Saxon, Viking Age and medieval. The padding
gets a 65th glyph, `᛫` (U+16EB, Runic single punctuation), which is why a line of
runes can end in a dot.

Both alphabets are constants at the top of `src/lib/crypto.ts`. A table published in
the source is not a key, and calling this step encryption would be the same mistake
as calling ROT13 encryption.

### An example

`HELLO` with the key `key`:

| After   | Value                               |
| ------- | ----------------------------------- |
| Phase 1 | `HELLO`, there is nothing to escape |
| Phase 2 | `23 20 35 27 2a` in hex             |
| Phase 3 | `IyA1Jyo=`                          |
| Phase 4 | `ᚨᛒᚠᛕᚩᛒᛈ᛫`                          |

Phase 2 is `H^k`, `E^e`, `L^y`, `L^k`, `O^e`: the key starts over after three
characters.

## How it breaks

Anyone can undo phases 4 and 3, which leaves a repeating-key XOR. That is a Vigenère
cipher over bytes instead of letters. The cipher was described in 1553, and a general
way to break it was published in 1863.

### A guessed word gives the key

XOR works both ways: `ciphertext ^ plaintext` is the key, repeated for as long as the
known plaintext runs. Whoever guesses that a message begins with `Meet me` reads
`runeruner` off the runes. A key that is shorter than the guess is known in full, and
with it the whole message.

### A sentence gives the key without a guess

A key of `n` characters splits the message into `n` columns, and each column was
masked with a single byte. For each one there are only 256 bytes to try, and the
right one makes the column look like what phase 1 writes: `%20` for the spaces, and
the common letters. The length does not have to be known either. A wrong length gives
columns that look like nothing, so an attacker tries them all and keeps the best.
(On paper, Kasiski's method and the index of coincidence find the length first.)

The test does this in about 30 lines. A message of 95 characters, 180 runes long, is
enough for its keys of four, six and eight letters, and one key takes about a
millisecond. A longer key needs a longer message: for twelve random letters it took
some 280 runes to be right in 98 of 100 tries.

### A short key can be found by trying them all

The key is used as it is, so the keys to try are the ones people type. Four lowercase
letters make 456,976 of them, and the test scores every one in about a quarter of a
second. Six letters make 309 million. A loop that drops a key at the first character
phase 1 cannot have written went through all of those in 2.5 seconds, on one core of
a laptop.

Nothing makes a guess expensive: there is no key derivation, no salt and no work
factor.

## What else leaks

- **The same message and key always give the same runes.** There is no nonce, so
  equal messages are visibly equal. The length of the runes also gives the length of
  what phase 1 wrote, within the rounding of Base64.
- **Nothing proves that a message is unchanged.** Another rune in one place changes one
  or two characters of what phase 1 wrote, and nothing else. The app refuses a result
  that phase 1 could not have written, which is how it tells a wrong key, but about
  three in ten of such changes pass that check.

## What to use instead

The browser ships what it takes to protect a message, and it is not much more code:

```js
const text = new TextEncoder()
const salt = crypto.getRandomValues(new Uint8Array(16))
const iv = crypto.getRandomValues(new Uint8Array(12))

const secret = await crypto.subtle.importKey('raw', text.encode(password), 'PBKDF2', false, [
  'deriveKey',
])
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: 600_000, hash: 'SHA-256' },
  secret,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt'],
)
const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, text.encode(message))
```

Every guess at the password now costs 600,000 rounds, the random `iv` makes equal
messages look different, and a changed ciphertext is refused. Send `salt` and `iv`
along with it: they are not secret. That is a different program, and its output does
not look like a carved stone.
