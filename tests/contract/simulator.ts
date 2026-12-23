import type { components } from '@dune/contracts'
import { type Context, Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { streamSSE } from 'hono/streaming'

type S = components['schemas']
type Thread = { chat: S['Chat']; messages: S['Message'][]; events: S['StreamEvent'][] }
type Visitor = { bot: string; expires: number; threads: Map<string, Thread> }
type Result = S['Accepted'] | S['Chat'] | S['VisitorToken']
const uuid = () => crypto.randomUUID()
const now = () => new Date().toISOString()
export const origin = 'http://127.0.0.1:5173'
const windowSize = 8

function fail(c: Context, status: 401 | 403 | 404 | 409 | 410 | 413 | 422 | 429, code: string) {
  return c.json({ request_id: uuid(), code, description: code.replaceAll('_', ' ') }, status)
}
function accept({ chat, messages, events }: Thread, text: string): S['Accepted'] {
  const conversation_id = chat.conversation_id
  const message_id = uuid()
  const visitor = {
    message_id,
    seq: messages.length + 1,
    source: 'visitor',
    text,
    created_at: now(),
  } as const
  messages.push(visitor)
  const envelope = () => ({ conversation_id, epoch: chat.epoch, event_id: events.length + 1 })
  events.push({ ...envelope(), type: 'message', payload: visitor })
  const faq = text === 'FAQ'
  const chunks = faq ? ['نفتح الساعة التاسعة.'] : ['خلال ', 'يومين ', 'داخل ', 'الرياض.']
  const reply = { message_id: uuid(), reply_to: message_id }
  if (!faq)
    for (const chunk of chunks)
      events.push({ ...envelope(), type: 'delta', payload: { ...reply, chunk } })
  const final = {
    message_id: reply.message_id,
    text: chunks.join(''),
    source: faq ? 'faq' : 'ai',
  } as const
  events.push({ ...envelope(), type: 'completed', payload: { ...final, reply_to: message_id } })
  chat.updated_at = now()
  messages.push({ ...final, seq: messages.length + 1, created_at: chat.updated_at })
  return { message_id, stream_url: `/v1/conversations/${conversation_id}/events` }
}

export function simulator(ttl = 3600000) {
  const app = new Hono<{ Variables: { visitor: Visitor; token: string } }>().basePath('/v1')
  const visitors = new Map<string, Visitor>()
  const writes = new Map<string, { body: string; result: Result }>()
  // No await between checking the key and recording the synthetic result.
  function once(c: Context, scope: string, body: object, status: 201 | 202, run: () => Result) {
    const key = JSON.stringify([scope, c.req.path, c.req.header('Idempotency-Key')])
    const fingerprint = JSON.stringify(body)
    const old = writes.get(key)
    if (old)
      return old.body === fingerprint ? c.json(old.result, status) : fail(c, 409, 'key_conflict')
    if (writes.size >= 2000) return fail(c, 429, 'restart_simulator')
    const result = run()
    writes.set(key, { body: fingerprint, result })
    return c.json(result, status)
  }
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'private, no-store')
    if (
      !/^127\.0\.0\.1(:\d+)?$/.test(c.req.header('Host') ?? '') ||
      (c.req.header('Origin') ?? origin) !== origin
    )
      return fail(c, 403, 'origin_denied')
    await next()
    c.header('Cache-Control', 'private, no-store')
  })
  app.use(
    '*',
    cors({
      origin,
      allowMethods: ['POST', 'GET'],
      allowHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'Last-Event-ID'],
    }),
  )
  app.use('*', bodyLimit({ maxSize: 16384, onError: (c) => fail(c, 413, 'body_too_large') }))
  app.use('*', async (c, next) => {
    if (c.req.method === 'POST') {
      const key = c.req.header('Idempotency-Key')
      if (!key || key.length > 128) return fail(c, 422, 'invalid_key')
    }
    if (c.req.path !== '/v1/visitor-sessions') {
      const token = /^Bearer (\S+)$/.exec(c.req.header('Authorization') ?? '')?.[1] ?? ''
      const visitor = visitors.get(token)
      if (!visitor || visitor.expires <= Date.now()) return fail(c, 401, 'invalid_session')
      c.set('visitor', visitor)
      c.set('token', token)
    }
    await next()
  })
  app.post('/visitor-sessions', async (c) => {
    if (c.req.header('Origin') !== origin) return fail(c, 403, 'origin_denied')
    const input = await c.req.json<S['VisitorInput']>().catch(() => null)
    if (
      !input ||
      Object.keys(input).length !== 2 ||
      !['local-a', 'local-b'].includes(input.bot_id) ||
      !['ar', 'en'].includes(input.locale)
    )
      return fail(c, 422, 'invalid_visitor')
    return once(c, input.bot_id, { bot_id: input.bot_id, locale: input.locale }, 201, () => {
      const access_token = uuid()
      const expires = Date.now() + ttl
      visitors.set(access_token, { bot: input.bot_id, expires, threads: new Map() })
      return { access_token, expires_at: new Date(expires).toISOString() }
    })
  })
  app.post('/conversations', async (c) => {
    const input = await c.req.json<S['NewChat']>().catch(() => null)
    if (!input || Object.keys(input).length !== 1 || !['ar', 'en'].includes(input.locale))
      return fail(c, 422, 'invalid_chat')
    const visitor = c.get('visitor')
    return once(c, c.get('token'), input, 201, () => {
      const chat: S['Chat'] = {
        conversation_id: uuid(),
        bot_id: visitor.bot,
        status: 'BOT',
        version: 1,
        epoch: 1,
        updated_at: now(),
      }
      visitor.threads.set(chat.conversation_id, { chat: { ...chat }, messages: [], events: [] })
      return chat
    })
  })
  app.post('/messages', async (c) => {
    const input = await c.req.json<S['Send']>().catch(() => null)
    if (
      !input ||
      Object.keys(input).length !== 2 ||
      typeof input.text !== 'string' ||
      typeof input.conversation_id !== 'string'
    )
      return fail(c, 422, 'invalid_message')
    const text = input.text.trim()
    if (!text || Array.from(text).length > 2000) return fail(c, 422, 'invalid_text')
    const thread = c.get('visitor').threads.get(input.conversation_id)
    if (!thread) return fail(c, 404, 'not_found')
    return once(
      c,
      c.get('token'),
      { conversation_id: input.conversation_id, text: input.text },
      202,
      () => accept(thread, text),
    )
  })
  app.get('/conversations/:id/messages', (c) => {
    const thread = c.get('visitor').threads.get(c.req.param('id'))
    if (!thread) return fail(c, 404, 'not_found')
    const limit = Number(c.req.query('limit') ?? 20)
    const end = Number(c.req.query('cursor') ?? thread.messages.length)
    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100 ||
      !Number.isInteger(end) ||
      end < 0 ||
      end > thread.messages.length
    )
      return fail(c, 422, 'invalid_page')
    const start = Math.max(0, end - limit)
    return c.json({
      conversation: thread.chat,
      items: thread.messages.slice(start, end),
      cursor_event_id: thread.events.length,
      next_cursor: start ? String(start) : undefined,
    } satisfies S['History'])
  })
  app.get('/conversations/:id/events', (c) => {
    const visitor = c.get('visitor')
    const thread = visitor.threads.get(c.req.param('id'))
    if (!thread) return fail(c, 404, 'not_found')
    const raw = c.req.header('Last-Event-ID') ?? '0'
    let cursor = Number(raw)
    if (!/^\d+$/.test(raw) || cursor > thread.events.length) return fail(c, 422, 'invalid_cursor')
    if (cursor < thread.events.length - windowSize) return fail(c, 410, 'cursor_expired')
    return streamSSE(c, async (stream) => {
      let heartbeat = 0
      while (!stream.aborted && Date.now() < visitor.expires) {
        const event = thread.events[cursor]
        if (event) {
          await stream.writeSSE({
            id: String(event.event_id),
            event: event.type,
            data: JSON.stringify(event),
          })
          cursor++
        } else if (Date.now() >= heartbeat) {
          await stream.write(': keepalive\n\n')
          heartbeat = Date.now() + 5000
        }
        await stream.sleep(event ? 15 : 100)
      }
    })
  })
  return app
}
