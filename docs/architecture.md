# Architecture

How the app is put together, and how to run a copy of it. The cipher itself is in
[cipher.md](cipher.md).

## The shape of it

One route, prerendered as static HTML, with the whole application mounted under
it as a single client component. There is no API route, no server action, no
database and no runtime. `npm run build` produces `/` and `/_not-found`, both
static, and the deployed copy is those files on a CDN.

```text
src/app/layout.tsx      the document: fonts, metadata, theme bootstrap
src/app/page.tsx        a server component whose entire job is to mount CryptoApp
src/app/globals.css     the design system: tokens, then components
src/components/         the window
src/lib/crypto.ts       the cipher
src/lib/theme.ts        the names and colours of the two themes
test/                   node:test over the cipher, and page.mjs over the page in Chrome
public/fonts/           the font of the runes
docs/images/            the README's pictures, kept out of public/ so they are not served
```

## State, and where it lives

`CryptoApp` holds three values: the mode, the input text and the key. The mode
switch, the key bar and the two panes below it take props. A pane remembers one
thing of its own, for a moment: that its text was copied.

There is no `output` state. The output is derived on every render:

```tsx
const { output, problem } = convert(mode, input, key)
```

The cipher takes one to two milliseconds for 10,000 characters, so deriving the
output is cheaper than keeping two pieces of state in step, and it cannot go
stale.

When nothing comes out, because the key is wrong or a character in the text is
cut in half, `problem` says so, `output` stays empty, and Copy and Swap are off.

`Swap` moves the output into the input and flips the mode, which is how you check
that something decodes back.

## Theme without a flash

`layout.tsx` carries one inline script that runs before the first paint. It takes
the choice from `localStorage`, or the theme of the system where there is none,
and writes it to `data-theme` on `<html>`. When the system changes its own, it does
so again.

Everything else follows that attribute: the colours in `globals.css`, and
`ThemeToggle`, which stores the choice and tells the browser what colour to give
its own bar. The names both sides need are in `src/lib/theme.ts`.

It is the only inline script this repository writes. Next.js adds its own, and
the `Content-Security-Policy` below carries `'unsafe-inline'` for both.

## Headers

Set in `next.config.ts`, applied to every route.

| Header                         | Value                                                                                                                                                                              | Why                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `Content-Security-Policy`      | `default-src`, `connect-src` and `font-src` at `'self'`, `img-src 'self' data:`, and `'none'` for `object-src`, `base-uri`, `form-action`, `frame-ancestors` and `script-src-attr` | The browser refuses requests to any other site            |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                                                                                                                                                      | A page that opened this one gets no handle on it          |
| `Cross-Origin-Resource-Policy` | `same-origin`                                                                                                                                                                      | No other site can load these files into its own page      |
| `X-Frame-Options`              | `DENY`                                                                                                                                                                             | Clickjacking, for browsers that predate `frame-ancestors` |
| `X-Content-Type-Options`       | `nosniff`                                                                                                                                                                          | No MIME sniffing                                          |
| `Referrer-Policy`              | `strict-origin-when-cross-origin`                                                                                                                                                  | An outbound link learns the origin, never the path        |
| `Permissions-Policy`           | `camera=(), microphone=(), geolocation=()`                                                                                                                                         | Nothing here needs any of the three                       |

`script-src` carries `'unsafe-inline'`, which is the one place this is looser
than it looks. Next.js needs it for the hydration data, and the theme script above
needs it too. Tightening it means a per-request nonce, and a nonce means the page
can no longer be static, which would trade the property that makes the privacy
claim simple for a directive that guards against injecting a script into a page
that has no server to inject one through. An attribute such as `onclick` still
runs nothing, because `script-src-attr` is closed. `npm run dev` adds
`'unsafe-eval'` for React's error stacks, and the build that ships does not have
it. Fonts are self-hosted rather than fetched from a font CDN, so `font-src
'self'` holds without exceptions and no request announces a visit.

### What the policy does not stop

A script that already runs in the page, one from a dependency gone bad for instance,
has two ways left to pass the text on:

- **It can send the whole tab to another address,** with the text in it. The reader
  sees the page go.
- **It can open a WebRTC connection.** The server it asks for on the way learns what
  the script puts into the request, and nothing shows. A
  [draft of the standard](https://w3c.github.io/webappsec-csp/#directive-webrtc) has
  a directive for this, which Chrome 159 does not know yet.

Both were tried on the hosted page in December 2026. So the policy is the second
lock. The first is that no code here sends the text anywhere, and that every
dependency is pinned to one version and its hash in `package-lock.json`.

## The runes need a font, and most systems have none

Nothing guarantees that a reader has a font with runes. Windows has Segoe UI
Historic and macOS has coverage, but a stock Linux or Android system has neither,
and there the entire output of this cipher arrives as a row of empty boxes: the one
thing the app exists to show.

So the runes travel with the page. `public/fonts/noto-sans-runic-subset.woff2`
is Noto Sans Runic cut down to the 64 glyphs the table uses plus the padding
mark, which is 2.4 KB, and `globals.css` declares it with
`unicode-range: U+16A0-16DF, U+16EB`. That range is what keeps it honest: the
face is fetched only by a page actually showing runes, and it can never
override a Latin character. It sits at the end of the `--mono` stack, so a
system that does have a runic face is free to use its own.

The font is under the SIL Open Font License 1.1, with the text beside it in
`public/fonts/OFL.txt`.

## Deployment

Vercel, from `main`. `vercel.json` names the framework and the commands, and
`cleanUrls` drops `.html` from paths. A pull request gets a preview URL, and
merging it into `main`, which is the only way in, deploys to production.

Nothing is required in the environment. `NEXT_PUBLIC_SITE_URL` is read in
`layout.tsx` for the canonical and Open Graph URLs, and it is optional: without
it the build falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `VERCEL_URL`,
then the production domain. Set it only when serving from a domain Vercel does
not know about.

Any host that runs Node works too. `npm run build` and `npm start` serve the same
page, and the headers above come along, because they are in `next.config.ts` and
not in Vercel's settings. A host for plain files is not enough: the build makes no
folder of finished pages, and nothing would send the headers.

A domain of your own goes under Settings, Domains.
[Vercel's guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
says which DNS record it needs.

## Checking a deployment

```sh
curl -sI https://stelegraphy.kevinpradith.my.id | grep -i 'content-security-policy\|x-frame-options'
```

The rest is the app itself: type something, swap, and see it come back.
