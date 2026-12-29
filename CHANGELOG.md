# Changelog

All notable changes to this project are recorded here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
While the version is below 1.0.0 the shape of `src/lib` may still change between
minor versions. A change that stops previously produced runes from decoding is a
breaking change and is called one here.

## [Unreleased]

### Added

- **The page is tested in a browser.** `npm run test:page` plays the build in
  Chrome: a message into runes and back, a wrong key, both themes with and without
  storage, and that no request goes anywhere else. CI runs it too.
- **The attacks are tests.** `npm test` breaks the cipher the three ways
  `docs/cipher.md` describes: by a guessed word, by one sentence without a guess,
  and by trying every key of four letters.
- **The runes ship with the page.** Runes are not in the default font set of a
  stock Linux or Android system, so the entire output of the cipher arrived there
  as empty boxes. Noto Sans Runic, subset to the 64 glyphs the
  table uses plus the padding mark, is 2.4 KB, self-hosted, and declared with
  `unicode-range: U+16A0-16DF, U+16EB` so it is fetched only by a page showing
  runes and can never override Latin text. SIL Open Font License 1.1.
- **Two screenshots of the running application** in the README, dark and light,
  captured from the built app in Chromium rather than mocked up.
- **The guide says who made this.** "Developed by" was followed by two profile
  links and no name. The name stands there now and opens the author's own site.

### Changed

- **One cipher, and no layer for more.** The registry in `src/lib/ciphers.ts`, the
  dispatch in `src/lib/process.ts` and the types that tied them together had one
  entry and are gone. `stelegraphyEncrypt` and `stelegraphyDecrypt` throw where
  they used to return an error as text.

### Fixed

- **A wrong key is told from a right one.** Only 25 to 62 in 100 wrong keys were
  refused, depending on the message; the rest gave rubbish without a word. Now a
  result has to be something the first phase could have written, and more than 99
  in 100 are refused. The error used to stand in the output box like a result, so
  Copy took it and Swap put it in the place of the runes. It is a note now, and
  both buttons are off.
- **The bar of the browser follows the chosen theme.** `theme-color`, which a phone
  paints that bar with, stayed light when the dark theme was chosen on a light
  system. And where storage is blocked, the page no longer starts in the light
  theme before it turns dark.
- **The keyboard can be followed.** The output box did not show that it had the
  focus, and the ring around everything else had a contrast of 2.3 to 1 in the
  light theme. It has at least 5.9 to 1 now, in both themes.
- **One word is a word.** The counter said "1 words", also for every line of runes.
- **The runes are called what they are.** The page and the documents spoke of 64
  Elder Futhark runes, but the Elder Futhark has 24. The table is the first 64 runes
  of Unicode, which belong to several alphabets. The title and the description of the
  page no longer promise a cryptography tool either, and it names its own address, so
  that a search engine does not list a copy of it under another one.
- **The documents say what is true.** A host for plain files cannot serve the
  build. The policy of the page does not stop a script from sending the whole tab
  elsewhere, nor from opening a WebRTC connection. All keys of six letters take
  seconds to try, not an afternoon. The README has 4 KB instead of 11.
- **The tool can be used on a phone.** The guide took 473 px of a page that was
  as high as the screen and did not scroll, so the two text fields were left
  32 px high or off the screen. Below 768 px, and on a phone on its side, the
  page scrolls now: the tool comes first, each field shows four lines of text,
  and the guide stands below. The fields use 16 px text there, so that Safari on
  iOS no longer zooms in when one is tapped.
- **The small labels can be read.** Section names, counters and placeholders had
  a contrast of 1.9 to 2.8 to 1 against what is behind them. They have at least
  4.6 to 1 now, in both themes and at every size. So does the note that a text
  was copied, whose green had 2.1 to 1 in the light theme.
- **The panel header no longer calls the transform a block cipher.** It read
  "Custom symmetric block cipher that outputs an encrypted ciphertext in Ancient
  Runes", so the same screen claimed encryption at the top while the sidebar
  note under it said the opposite.

### Security

- **The headers refuse what the page never needed.** `eval` was allowed although
  only the development build calls it. Plugins, a changed base address, forms and
  inline handlers were not mentioned at all, and other sites could keep a handle
  on this page or load its files. `X-XSS-Protection` is gone, because the filter
  it switched no longer exists.
- **Next.js 16.5.3.** 16.3.4 was exposed to a critical remote code execution in
  the `next/og` `ImageResponse` path and to several cache and response-header
  disclosure advisories. 16.5.2 closed eight more, one of which touches this
  application: the build fetched its fonts while still trusting certificate
  authorities known to be compromised (CVE-2026-154807). React moves to 19.3.1,
  and the refreshed lockfile also clears the transitive `source-map-js` and
  `brace-expansion` advisories.

## [0.2.0] - 2026-09-03

The documentation stops overselling the cipher, and there is now something
checking it.

### Added

- **A test suite.** `npm test` runs `node:test` over the cipher: the round trip,
  text outside ASCII, a key outside ASCII, the wrong key, an empty key, empty
  input, and input that is not runes. It compiles with `tsc` into `.test-build/`
  first rather than relying on Node's built-in type stripping, which is missing
  from some distribution builds and so would have made the suite pass on some
  machines and not others.
- **CI on Node 22.18 and 24**, running typecheck, lint, format check, tests and
  build. CodeQL with the `security-extended` pack analyses every push and pull
  request, OpenSSF Scorecard scores the repository itself weekly, and Dependabot
  watches npm and the actions. Every action is pinned to a commit rather than a
  tag.
- **The files a public repository is expected to carry**: an MIT `LICENSE` that
  was previously only implied by a sentence in the README, `SECURITY.md`,
  `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CITATION.cff`, issue and pull request
  templates, and `CODEOWNERS`.
- **Prettier**, pinned, at 100 columns with single quotes and no semicolons. CI
  checks the formatting rather than applying it.

### Changed

- **The README says what the cipher is.** It previously described a repeating-key
  XOR as a "custom-designed symmetric block cipher" with "uncompromising" this and
  "aesthetically profound" that. It now opens with a warning that the transform is
  a Vigenère cipher over bytes, and `docs/cipher.md` names the three attacks that
  break it. The runes are the point; the security never was, and saying otherwise
  was the one genuinely harmful thing in the repository.
- **Six documents became two.** The `docs/` folder held a PRD, an ERD, an API
  reference, an architecture note, a deployment guide and an index, for a single
  page with one function in it. The ERD described no data, because there is none.
  What survived is `docs/cipher.md` and `docs/architecture.md`.
- **One live URL.** The README, the docs index and the metadata fallback in
  `layout.tsx` each named a different address. All three now say
  `stelegraphy.kevinpradith.my.id`.
- `src/lib/crypto.ts` lost the class wrapping its two functions, and the XOR walk
  that was written out twice is now one function used in both directions, which is
  the property the cipher rests on.

### Fixed

- **A key containing a character above U+00FF no longer fails.** The XOR of an
  ASCII byte with, say, an emoji produced a value wider than a byte, `btoa` threw,
  and the user was shown `Encryption Error` with a DOM exception in it. The key
  byte is now masked to 8 bits. Keys that already worked produce the same runes
  as before.

## [0.1.0] - 2026-08-31

First working version.

### Added

- The Stèlegraphy cipher: URI-safe serialization, repeating-key XOR, Base64, and
  a one-to-one mapping onto 64 Elder Futhark runes with a 65th glyph for padding.
- A macOS-styled single window: title bar, sidebar, encrypt and decrypt toggle,
  Master Key bar, two I/O panes with copy and word count, and a swap button.
- Light and dark themes, chosen from the system by default, remembered in
  `localStorage`, and applied by an inline script before first paint so the page
  does not flash the wrong one.
- Security headers on every route, including a `Content-Security-Policy` with
  `connect-src 'self'`, and fonts self-hosted by `next/font` so no request
  reaches a font CDN.
- Open Graph and Twitter card metadata, so a pasted link arrives as a picture of
  the app.

[Unreleased]: https://github.com/kevinpradith/stelegraphy/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/kevinpradith/stelegraphy/compare/5a7fa2e...v0.2.0
[0.1.0]: https://github.com/kevinpradith/stelegraphy/commits/5a7fa2e
