# Stèlegraphy

[![CI](https://github.com/kevinpradith/stelegraphy/actions/workflows/ci.yml/badge.svg)](https://github.com/kevinpradith/stelegraphy/actions/workflows/ci.yml)
[![CodeQL](https://github.com/kevinpradith/stelegraphy/actions/workflows/codeql.yml/badge.svg)](https://github.com/kevinpradith/stelegraphy/actions/workflows/codeql.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22.18-brightgreen.svg)](package.json)

Type a sentence, get a line of runes back, and get the sentence back out of the
runes with the same key. It runs in the browser tab and sends nothing anywhere.
Try it at **[stelegraphy.kevinpradith.my.id](https://stelegraphy.kevinpradith.my.id)**.

> [!WARNING]
> **This is not encryption, and it is not steganography.** It is a repeating-key
> XOR, a Vigenère cipher over bytes, followed by two public encodings. One
> sentence in runes is enough to find the key, and `npm test` does it. Do not put
> anything behind it that you would mind a stranger reading.

![The window in its dark theme: the guide on the left, the message "Meet me at dawn" in the input, and the same message as runes in the output, under the key "rune".](docs/images/window-dark.webp)

![The same window in its light theme, with the same message and the same runes.](docs/images/window-light.webp)

## Why it exists

Runes look like a secret. Tools of this kind are usually sold on that, as if
looking secret and being secret were the same. This one does the fun half and
says the other half out loud: the output is nice to look at, and it protects
nothing.

To protect a message in a browser, use what the browser ships.
[docs/cipher.md](docs/cipher.md#what-to-use-instead) has the few lines it takes.

## How it works

| Phase            | What happens                                         | Undone by            |
| ---------------- | ---------------------------------------------------- | -------------------- |
| 1. Serialization | `encodeURIComponent` turns any text into ASCII       | `decodeURIComponent` |
| 2. XOR masking   | every byte is XORed with the key, which repeats      | the same XOR         |
| 3. Base64        | the bytes become characters of a 64-letter alphabet  | `atob`               |
| 4. Runes         | each of those characters has a rune, always the same | the same table       |

Only phase 2 needs the key. [docs/cipher.md](docs/cipher.md) goes through all four
with an example, and through the attacks that break them.

## Run it

Node 22.18 or newer, and nothing else: no accounts, no services, no environment
variables.

```sh
npm install
npm run dev     # http://localhost:3000
npm run build   # the build that ships
npm start       # serves that build
```

[docs/architecture.md](docs/architecture.md) says how the app is put together and
how to deploy a copy.

## Privacy

What you type and the runes that come out never leave the tab. After the page has
loaded it asks its own server for one more file, the font of the runes, and for
nothing else: no analytics, no API, no font service. The browser remembers the
theme you chose, and that is all it remembers.

The page is also sent with a policy under which the browser refuses requests to any
other site. That is a second lock and not a guarantee:
[docs/architecture.md](docs/architecture.md#what-the-policy-does-not-stop) says what
gets past it.

## What it leaves out

- **More ciphers.** There is one, and no layer for more.
- **Files.** Text goes in and runes come out.
- **Links that carry a message.** A link ends up in histories and logs, and for a
  cipher this weak that is a worse place than a clipboard.

## Help and contributing

[Open an issue](https://github.com/kevinpradith/stelegraphy/issues/new/choose) for
a bug or an idea. [CONTRIBUTING.md](CONTRIBUTING.md) has the checks a pull request
has to pass, [SECURITY.md](SECURITY.md) says how to report a flaw in private, and
[CHANGELOG.md](CHANGELOG.md) what changed. Everyone is held to the
[code of conduct](CODE_OF_CONDUCT.md).

Stèlegraphy is made and looked after by [Kevin Praditiansyah](https://kevinpradith.cv).

## Licence

[MIT](LICENSE). The font of the runes is Noto Sans Runic, under the
[SIL Open Font License 1.1](public/fonts/OFL.txt).
