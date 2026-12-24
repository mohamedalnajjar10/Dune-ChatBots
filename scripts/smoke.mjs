import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { JSDOM } from 'jsdom'
import jobs from '../apps/jobs/dist/index.js'
import { messages } from '../packages/i18n/dist/index.js'

const response = await jobs.fetch(new Request('http://127.0.0.1/health'))
assert.deepEqual(await response.json(), { status: 'ok', service: 'jobs' })
const root = new URL('../apps/web/dist/', import.meta.url)
const { window } = new JSDOM(readFileSync(new URL('index.html', root), 'utf8'), {
  url: 'http://127.0.0.1:5173/',
})
const { document } = window
try {
  for (const key of [
    'window',
    'document',
    'HTMLElement',
    'customElements',
    'MutationObserver',
    'location',
    'history',
  ])
    globalThis[key] = window[key]
  const src = document.querySelector('script[type=module]').getAttribute('src')
  const entry = new URL(src.slice(1), root)
  assert.match(readFileSync(entry, 'utf8'), /^["']use client["'];/)
  await import(entry)
  await import('../apps/widget/dist/widget.js')
  for (const [locale, dir] of [
    ['ar', 'rtl'],
    ['en', 'ltr'],
  ]) {
    if (locale === 'en') document.querySelector('a').click()
    for (let i = 0; i < 100 && document.title !== `Dune · ${messages[locale].title}`; i++)
      await delay(20)
    assert.equal(document.querySelector('h1').textContent, messages[locale].title)
    assert.equal(document.documentElement.lang, locale)
    assert.equal(document.documentElement.dir, dir)
    const widget = document.createElement('dune-chat')
    widget.lang = locale
    document.body.append(widget)
    const panel = widget.shadowRoot.querySelector('p')
    const button = widget.shadowRoot.querySelector('button')
    assert.equal(panel.dir, dir)
    assert.equal(button.textContent, messages[locale].chat)
    assert(panel.hidden)
    button.click()
    assert(!panel.hidden)
    button.click()
    assert(panel.hidden)
    widget.remove()
  }
  console.log('Jobs, i18n, web and widget DOM OK (ar/rtl, en/ltr)')
} finally {
  window.close()
}
