/**
 * Plays the built page in Chrome: npm run build, then npm run test:page.
 * CHROME_BIN names the browser where it is not in one of the usual places.
 */
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { after, before, test } from 'node:test'
import next from 'next'
import { chromium } from 'playwright-core'

const executablePath = process.env.CHROME_BIN
const app = next({ dev: false })
let server, browser, base

before(async () => {
  await app.prepare()
  const answer = app.getRequestHandler()
  server = createServer((request, response) => answer(request, response)).listen(0, 'localhost')
  await once(server, 'listening')
  base = `http://localhost:${server.address().port}`
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
})

after(async () => {
  await browser?.close()
  server?.closeAllConnections()
  server?.close()
  await app.close()
})

/** Opens the page as somebody new. `seen` collects what it asks for and what it complains about. */
async function open({ system = 'light', before } = {}) {
  const context = await browser.newContext({ colorScheme: system })
  context.setDefaultTimeout(5000)
  const page = await context.newPage()
  const seen = { requests: [], complaints: [] }
  page.on('request', (request) => seen.requests.push(request.url()))
  page.on('console', (message) => seen.complaints.push(message.text()))
  page.on('pageerror', (error) => seen.complaints.push(String(error)))
  if (before) await page.addInitScript(before)
  await page.goto(base)
  // A key pressed before React has put its mark on the page could be lost.
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('.app')).some((name) => name.startsWith('__react')),
  )
  return { page, seen }
}

const button = (page, name) => page.getByRole('button', { name, exact: true })
const box = (page, name) => page.getByRole('textbox', { name, exact: true })

/** The theme on the page, and the colour a browser takes from it for its own bar. */
const theme = (page) =>
  page.evaluate(() => {
    const bars = [...document.querySelectorAll('meta[name="theme-color"]')]
    return [
      document.documentElement.dataset.theme,
      bars.find((bar) => matchMedia(bar.media).matches).content,
    ].join(' ')
  })
const LIGHT = 'light #F6F6F4'
const DARK = 'dark #1C1C1E'

test('a message goes into runes and comes back, and nothing leaves the page', async () => {
  const { page, seen } = await open()
  await box(page, 'Key').fill('rune')
  await box(page, 'Input').fill('Meet me at dawn')
  const runes = await box(page, 'Output').inputValue()
  assert.match(runes, /^[ᚠ-ᛟ]+$/)

  const before = seen.requests.length
  await button(page, 'Swap input and output').click()
  assert.equal(await box(page, 'Input').inputValue(), runes)
  assert.equal(await box(page, 'Output').inputValue(), 'Meet me at dawn')
  assert.equal(seen.requests.length, before)
  assert.deepEqual(
    seen.requests.filter((url) => new URL(url).origin !== base),
    [],
  )
  assert.deepEqual(seen.complaints, [])
})

test('a wrong key leaves a note, and nothing to copy or to swap', async () => {
  const { page } = await open()
  await button(page, 'Decrypt').click()
  await box(page, 'Input').fill('ᚯᛑᚠᚫᚤᚵᚽᚧᚷᛀᛀᚷᚴᚥᛑᚵᚤᛐᚥᚫᚵᛔᚨᚱᚣᛑᚨᚼ')
  await box(page, 'Key').fill('wrong')
  assert.equal(await box(page, 'Output').inputValue(), '')
  assert.match(await page.getByRole('status').innerText(), /^No message comes out\./)
  assert.ok(await button(page, 'Copy output').isDisabled())
  assert.ok(await button(page, 'Swap input and output').isDisabled())

  await box(page, 'Key').fill('rune')
  assert.equal(await box(page, 'Output').inputValue(), 'Meet me at dawn')
  assert.equal(await page.getByRole('status').innerText(), '')
})

test('every control shows that the keyboard is on it', async () => {
  const { page } = await open()
  // With something in both boxes, so that no button is switched off.
  await box(page, 'Input').fill('Meet me at dawn')
  await box(page, 'Key').fill('rune')
  // The next Tab starts from where somebody clicked last: the top of the page.
  await page.mouse.click(1, 1)

  const bare = []
  let stops = 0
  for (; stops < 50; stops++) {
    await page.keyboard.press('Tab')
    const control = await page.evaluate(() => {
      const { id, tagName, ariaLabel, textContent } = document.activeElement
      const { outlineStyle, boxShadow } = getComputedStyle(document.activeElement)
      return {
        name: tagName === 'BODY' ? '' : id || ariaLabel || textContent,
        marked: outlineStyle !== 'none' || boxShadow !== 'none',
      }
    })
    if (!control.name) break
    if (!control.marked) bare.push(control.name)
  }
  // The input is the one field where a cursor blinks instead.
  assert.deepEqual(bare, ['io-input'])
  assert.equal(stops, 14)
})

test('the theme is that of the system until one is chosen', async () => {
  const { page, seen } = await open({ system: 'dark' })
  assert.equal(await theme(page), DARK)
  await page.emulateMedia({ colorScheme: 'light' })
  await button(page, 'Switch to dark mode').waitFor()
  assert.equal(await theme(page), LIGHT)

  await button(page, 'Switch to dark mode').click()
  await button(page, 'Switch to light mode').waitFor()
  assert.equal(await theme(page), DARK)
  await page.reload()
  await button(page, 'Switch to light mode').waitFor()
  assert.equal(await theme(page), DARK)
  assert.deepEqual(seen.complaints, [])
})

test('the theme also follows the system where nothing can be stored', async () => {
  const { page, seen } = await open({
    system: 'dark',
    before: () =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Access is denied for this document.', 'SecurityError')
        },
      }),
  })
  assert.equal(await theme(page), DARK)
  await button(page, 'Switch to light mode').click()
  await button(page, 'Switch to dark mode').waitFor()
  assert.equal(await theme(page), LIGHT)
  assert.deepEqual(seen.complaints, [])
})
