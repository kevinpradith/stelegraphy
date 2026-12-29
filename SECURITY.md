# Security policy

## The cipher is not a secret worth reporting

Read this before writing a report. Stèlegraphy's transform is a repeating-key XOR
wrapped in Base64 and a public table of runes. A guessed word gives the key, one
sentence gives it without a guess, and a short key can be found by trying them all.
[docs/cipher.md](docs/cipher.md) describes that on purpose, and `npm test` does it. A
report saying the cipher is weak repeats the documentation, and will be closed.

## Reporting a vulnerability

Please report security issues privately rather than opening a public issue.

Use [GitHub's private vulnerability reporting](https://github.com/kevinpradith/stelegraphy/security/advisories/new)
on this repository. It opens a private thread visible only to the maintainer, and
it can be turned into a published advisory once a fix is out.

Expect an acknowledgement within seven days. If you have had no reply after that,
the report may not have reached anyone, so open a public issue saying only that
you are waiting on a security response. Do not put the details in it.

## Supported versions

`main`, which is what the site runs. A tag marks a point in its history and gets no
fixes of its own.

## What is in scope

The claim this project makes is that the text you type never leaves the browser
tab, and that visiting the site cannot be turned against you. Anything that
breaks either claim is a vulnerability here:

- Any path by which the input, the output or the Master Key reaches the network.
  Once the page has loaded it asks for one more file, the font of the runes, when
  the first ones are shown. Any other request is a finding.
- A request to another site that gets past the `Content-Security-Policy` in
  `next.config.ts`. Two ways that no policy closes today are
  [known already](docs/architecture.md#what-the-policy-does-not-stop). The framing,
  referrer and permissions headers beside it count as well.
- Cross-site scripting through anything typed into the input or key boxes, or
  through anything pasted into the output box before it is swapped back.
- A way to make the theme bootstrap script in `src/app/layout.tsx` execute
  something other than what the file contains. It is the one inline script here
  and it reads `localStorage`.
- Anything a compromised or typosquatted dependency in `package-lock.json` can do
  that the headers above do not already prevent.

## What is not in scope

- **The strength of the cipher.** See the first section. Recovering a key from
  ciphertext is the documented behaviour of a repeating-key XOR.
- Reading the table of runes, the Base64 alphabet or the padding glyph out of
  `src/lib/crypto.ts`. They are published there, and none of them is a key.
- A script that sends the whole tab to another address. No header forbids that, as
  [docs/architecture.md](docs/architecture.md#headers) says. A way to get such a
  script into the page is a finding.
- The Master Key being visible in a text input on your own screen. It is not
  a stored credential, and there is no account behind it.
- Denial of service from text you paste into your own tab.
- Anything that requires an attacker to already be running code as you.
- Reports produced by a scanner with no accompanying explanation of how the
  finding applies to a static site with no server-side code and no backend.

## How this is checked

`npm test` covers the cipher, and `npm run test:page` plays the built page in Chrome
and fails if it asks another origin for anything. CodeQL analyses every push and pull
request with the `security-extended` pack, and Dependabot watches npm and the actions.
Every action is pinned to a commit, because a tag can be moved, and the token of the
workflows can only read.
