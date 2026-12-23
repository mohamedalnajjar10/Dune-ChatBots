import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { type components, createDuneClient } from '@dune/sdk'
import { serve } from '@hono/node-server'
import { parse } from 'yaml'
import { validator } from './schema.ts'
import { origin, simulator } from './simulator.ts'

type S = components['schemas']
type Client = ReturnType<typeof createDuneClient>
const schema = validator(
  parse(readFileSync('docs/contracts/openapi.yaml', 'utf8'), { maxAliasCount: 10000 }),
)
function check<K extends keyof S>(name: K, data: S[K] | undefined): S[K] {
  const valid = schema(name)
  assert(data && valid(data), JSON.stringify(valid.errors))
  return data
}
let url: string
const server = serve({ hostname: '127.0.0.1', port: 0, fetch: simulator().fetch })
before(async () => {
  if (!server.listening) await new Promise((resolve) => server.once('listening', resolve))
  const address = server.address()
  assert(address && typeof address !== 'string')
  url = `http://127.0.0.1:${address.port}/v1`
})
after(() => {
  server.close()
  if ('closeAllConnections' in server) server.closeAllConnections()
})
const write = (key: string = crypto.randomUUID()) => ({ header: { 'Idempotency-Key': key } })
const path = (id: string) => ({ path: { id } })
async function visit(bot_id = 'local-a') {
  const session = await createDuneClient(url).visitorSession({
    body: { bot_id, locale: 'ar' },
    params: { header: { ...write().header, Origin: origin } },
  })
  assert.equal(session.response.status, 201)
  const client = createDuneClient(url, check('VisitorToken', session.data).access_token)
  const options = { params: write(), body: { locale: 'ar' } }
  const result = await client.createConversation(options)
  assert.equal(result.response.status, 201)
  assert.deepEqual((await client.createConversation(options)).data, result.data)
  const chat = check('Chat', result.data)
  assert.equal(chat.status, 'BOT')
  return { client, id: chat.conversation_id }
}
function send(client: Client, id: string, text: string, key?: string) {
  return client.send({ body: { conversation_id: id, text }, params: write(key) })
}
async function history(client: Client, id: string, query?: { limit: number; cursor?: string }) {
  const result = await client.history({ params: { ...path(id), query } })
  assert.equal(result.response.status, 200)
  assert.match(result.response.headers.get('cache-control') ?? '', /no-store/)
  return check('History', result.data)
}
async function read(client: Client, id: string, cursor: number, count: number) {
  const result = await client.events({
    params: { ...path(id), header: { 'Last-Event-ID': cursor } },
    signal: AbortSignal.timeout(5000),
  })
  assert.equal(result.response.status, 200)
  assert.match(result.response.headers.get('content-type') ?? '', /text\/event-stream/)
  assert(result.data)
  const reader = result.data.getReader()
  const decoder = new TextDecoder()
  const frames: S['StreamEvent'][] = []
  let pending = ''
  try {
    while (frames.length < count) {
      const { done, value } = await reader.read()
      assert(!done)
      pending += decoder.decode(value, { stream: true })
      const blocks = pending.split(/\r?\n\r?\n/)
      pending = blocks.pop() ?? ''
      for (const block of blocks) {
        if (block.startsWith(':')) continue
        const fields = Object.fromEntries(
          block
            .split(/\r?\n/)
            .map((line) => [line.split(':')[0], line.slice(line.indexOf(':') + 1).trim()]),
        )
        const event = check('StreamEvent', JSON.parse(fields.data))
        assert.equal(event.type, fields.event)
        assert.equal(event.event_id, Number(fields.id))
        assert.equal(event.event_id, cursor + frames.length + 1)
        assert.equal(event.conversation_id, id)
        assert.equal(event.epoch, 1)
        frames.push(event)
        if (frames.length === count) break
      }
    }
  } finally {
    await reader.cancel()
  }
  return frames
}
test('FAQ: 50 concurrent posts, one 202 receipt and direct completion', async () => {
  const { client, id } = await visit()
  const start = await history(client, id)
  assert.equal(start.cursor_event_id, 0)
  const key = crypto.randomUUID()
  const results = await Promise.all(Array.from({ length: 50 }, () => send(client, id, 'FAQ', key)))
  const receipt = check('Accepted', results[0]?.data)
  for (const result of results) {
    assert.equal(result.response.status, 202)
    assert.deepEqual(result.data, receipt)
  }
  assert.equal(receipt.stream_url, `/v1/conversations/${id}/events`)
  const conflict = await send(client, id, 'different', key)
  assert.equal(conflict.response.status, 409)
  check('Failure', conflict.error)
  const [message, completed] = await read(client, id, start.cursor_event_id, 2)
  assert(message?.type === 'message' && completed?.type === 'completed')
  assert.equal(message.payload.message_id, receipt.message_id)
  assert.equal(completed.payload.reply_to, receipt.message_id)
  assert.equal(completed.payload.source, 'faq')
  assert.equal((await history(client, id)).items.length, 2)
})
test('AI: abort after three chunks, resume once, recover from 410 and page while appending', async () => {
  const { client, id } = await visit()
  const start = await history(client, id)
  const sent = await send(client, id, 'متى يصل الشحن؟')
  assert.equal(sent.response.status, 202)
  const receipt = check('Accepted', sent.data)
  const first = await read(client, id, start.cursor_event_id, 4)
  const last = first.at(-1)
  assert(last?.type === 'delta')
  const rest = await read(client, id, last.event_id, 2)
  const frames = first.concat(rest)
  assert.deepEqual(
    frames.map((f) => f.type),
    ['message', 'delta', 'delta', 'delta', 'delta', 'completed'],
  )
  const final = frames.at(-1)
  assert(final?.type === 'completed')
  assert.equal(final.payload.source, 'ai')
  assert.equal(final.payload.reply_to, receipt.message_id)
  let text = ''
  for (const event of frames) {
    if (event.type !== 'delta') continue
    assert.equal(event.payload.message_id, final.payload.message_id)
    assert.equal(event.payload.reply_to, receipt.message_id)
    text += event.payload.chunk
  }
  assert.equal(text, final.payload.text)
  assert.equal(text, 'خلال يومين داخل الرياض.')
  await send(client, id, 'again')
  const stale = await client.events({
    params: { ...path(id), header: { 'Last-Event-ID': 1 } },
    signal: AbortSignal.timeout(3000),
  })
  assert.equal(stale.response.status, 410)
  check('Failure', stale.error)
  const snapshot = await history(client, id, { limit: 2 })
  assert.equal(snapshot.cursor_event_id, 12)
  assert.deepEqual(
    snapshot.items.map((m) => m.seq),
    [3, 4],
  )
  assert(snapshot.next_cursor)
  await send(client, id, 'FAQ')
  const older = await history(client, id, { limit: 2, cursor: snapshot.next_cursor })
  assert.deepEqual(
    older.items.map((m) => m.seq),
    [1, 2],
  )
  assert.equal(older.items[1]?.text, text)
  assert.deepEqual(
    (await read(client, id, snapshot.cursor_event_id, 2)).map((f) => f.event_id),
    [13, 14],
  )
})
test('ownership enforced before replay, history and resume, keys scoped per visitor', async () => {
  const { client, id } = await visit()
  const key = crypto.randomUUID()
  const receipt = check('Accepted', (await send(client, id, 'FAQ', key)).data)
  for (const bot of ['local-a', 'local-b']) {
    const other = await visit(bot)
    assert.equal((await other.client.history({ params: path(id) })).response.status, 404)
    assert.equal(
      (
        await other.client.events({
          params: { ...path(id), header: { 'Last-Event-ID': 1 } },
          signal: AbortSignal.timeout(3000),
        })
      ).response.status,
      404,
    )
    assert.equal((await send(other.client, id, 'FAQ', key)).response.status, 404)
    assert.notEqual(
      check('Accepted', (await send(other.client, other.id, 'FAQ', key)).data).message_id,
      receipt.message_id,
    )
  }
  assert.equal((await createDuneClient(url).history({ params: path(id) })).response.status, 401)
})
test('reject wrong origin, missing key, invalid text, oversized body and cursor', async () => {
  const { client, id } = await visit()
  assert.equal(
    (await client.history({ params: path(id), headers: { Origin: 'http://localhost:5173' } }))
      .response.status,
    403,
  )
  for (const [text, status] of [
    ['  ', 422],
    ['a'.repeat(2001), 422],
    ['a'.repeat(16385), 413],
  ] as const) {
    const result = await send(client, id, text)
    assert.equal(result.response.status, status)
    check('Failure', result.error)
  }
  assert.equal((await send(client, id, 'FAQ', '')).response.status, 422)
  assert.equal(
    (
      await client.events({
        params: { ...path(id), header: { 'Last-Event-ID': 100 } },
        signal: AbortSignal.timeout(3000),
      })
    ).response.status,
    422,
  )
  assert.equal((await history(client, id)).items.length, 0)
})
