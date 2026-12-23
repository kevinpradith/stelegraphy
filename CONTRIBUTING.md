# Contributing

Issues and pull requests are welcome.

## Licensing of contributions

By opening a pull request you agree that your contribution is licensed under the
[MIT License](LICENSE), the same terms as the rest of the project. There is no
separate agreement to sign.

## One thing that will not be merged

A pull request that presents the cipher as secure, or that removes the warning
saying it is not, will be closed. Making the runes look better is welcome.
Claiming they protect anything is not. If you want to add real encryption, that
is a different program built on `crypto.subtle`, and it is worth its own
repository rather than a flag in this one.

## Before you open a pull request

```sh
npm install
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run test:page
```

The last one plays the built page in Chrome, or in the browser that `CHROME_BIN`
names. CI runs the same commands on Node 22.18 and 24. Formatting is Prettier's,
pinned to an exact version and configured in `.prettierrc.json`: 100 columns,
single quotes, no semicolons. `npm run format` writes it, and CI runs
`format:check` rather than `format`, so a pull request is told what to run
instead of having its diff rewritten underneath it.

`main` takes nothing but pull requests, the maintainer's included. The checks
have to pass on top of the current `main`, so a branch that has fallen behind is
updated first, and a change by somebody else needs an approval. A fix comes with
a test that fails without it. A tag that names a release cannot be moved or
deleted.

## Touching the cipher

`src/lib/crypto.ts` has tests in `test/crypto.test.ts`, and a change to the
transform will break the round trip in an obvious way or in a way only the
Unicode case catches. Add the case rather than adjusting the expectation.
`test/properties.test.ts` says what has to hold for every message and every key,
and fast-check makes those up. A failure there prints the smallest input that
breaks the rule: that input is the case to add. `test/attacks.test.ts` breaks the
cipher the way `docs/cipher.md` describes, so the two are changed together.

Anything that changes the ciphertext for an input that already worked is a
breaking change, because runes somebody saved last year should still decode. Say
so in the pull request, and it goes in the changelog under that heading.

`npm test` compiles with `tsc` into `.test-build/` before running `node:test`,
rather than relying on Node's built-in type stripping, which is absent from some
distribution builds of Node.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): a
`type(scope): summary` line in the imperative, under about 72 characters, with
the body explaining why rather than what. `feat`, `fix`, `docs`, `style`,
`refactor`, `test`, `build`, `ci`, `chore`, and `!` before the colon for a change
that breaks decoding of existing runes.

The subject says what the change does to the program, not which files moved.

A pull request is merged as one commit, so it should hold one change. GitHub signs
that commit, so yours need no signature.

## Reporting something

- A bug or a request: [open an issue](https://github.com/kevinpradith/stelegraphy/issues/new/choose).
- A security issue: privately, per [SECURITY.md](SECURITY.md). Note the first
  section there before reporting that the cipher is weak.
