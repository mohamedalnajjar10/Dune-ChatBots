import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createDuneClient } from '@dune/sdk'
import { parse } from 'yaml'
import { validator } from './schema.ts'

const spec = parse(readFileSync('docs/contracts/openapi.yaml', 'utf8'), { maxAliasCount: 10000 })
const schema = validator(spec)
const get = (path: string) => spec.paths[path].get
const verify = spec.paths['/bots/{bot}/verify-domain'].post
const entries = get('/bots/{bot}/knowledge')
const members = get('/tenants/{tenant}/members')
const invitations = get('/tenants/{tenant}/invitations')
const imports = get('/bots/{bot}/imports')
const instant = '2026-12-23T00:00:00Z'

test('owner-only metadata, bounded pagination and optional filters', () => {
  for (const operation of [members, invitations, imports, entries, verify]) {
    assert.equal(operation['x-access'], 'owner')
    assert.deepEqual(operation.security, [{ StaffToken: [] }])
    assert.equal(
      operation.responses.default.content['application/json'].schema.$ref,
      '#/components/schemas/Failure',
    )
  }
  for (const list of [invitations, imports, entries]) {
    const query = list.parameters.filter((p: { in: string }) => p.in === 'query')
    assert(query.every((p: { required?: boolean }) => !p.required))
    assert.deepEqual(query.find((p: { name: string }) => p.name === 'limit').schema, {
      type: 'integer',
      minimum: 1,
      maximum: 100,
      default: 20,
    })
    assert(query.some((p: { name: string }) => p.name === 'cursor'))
  }
  assert.equal(invitations.parameters.at(-1).schema.default, 'PENDING')
  assert.equal(members.parameters.at(-1).schema.default, false)
  const knowledge = spec.components.schemas.KnowledgeInput.properties
  for (const p of entries.parameters.slice(-2)) assert.deepEqual(p.schema, knowledge[p.name])
})
test('list projections exclude secrets, document content and session enrichment', () => {
  const invite = {
    invitation_id: 'i',
    email_hint: 'a***@example.invalid',
    expires_at: instant,
    status: 'PENDING',
  }
  const job = { job_id: 'j', status: 'FAILED', locale: 'ar', created_at: instant }
  const validInvites = schema('InvitationList')
  const validImports = schema('ImportList')
  assert(validInvites({ items: [invite, { ...invite, status: 'EXPIRED' }] }))
  for (const field of [
    { token: 'x' },
    { token_digest: 'x' },
    { email_hint: 'a@example.invalid' },
    { status: 'ACCEPTED' },
  ])
    assert(!validInvites({ items: [{ ...invite, ...field }] }))
  assert(validImports({ items: [job], next_cursor: 'cursor' }))
  for (const field of ['text', 'title', 'actor_id', 'error'])
    assert(!validImports({ items: [{ ...job, [field]: 'x' }] }))
  const member = { user_id: 'u', tenant_id: 't', role: 'AGENT' }
  const display = { ...member, email: 'a@example.invalid', display_name: 'A' }
  assert(schema('MemberList')({ items: [member, display] }))
  assert(!schema('Member')({ ...display }))
  assert(!schema('MemberList')({ items: [{ ...display, subject: 'x' }] }))
})
test('generated SDK preserves legacy calls and sends owner queries to the expected scope', async () => {
  const requests: Request[] = []
  const client = createDuneClient('http://127.0.0.1/v1')
  const capture: typeof fetch = async (input) => {
    assert(input instanceof Request)
    requests.push(input)
    return Response.json({ items: [] })
  }
  const team = { tenant: 'a' }
  const bot = { bot: 'b' }
  await client.listMembers({ params: { path: team }, fetch: capture })
  await client.entries({ params: { path: bot }, fetch: capture })
  await client.listMembers({
    params: { path: team, query: { include_display: true } },
    fetch: capture,
  })
  await client.listInvitations({
    params: { path: team, query: { status: 'EXPIRED', limit: 2 } },
    fetch: capture,
  })
  await client.listImports({ params: { path: bot, query: { cursor: 'next' } }, fetch: capture })
  await client.entries({
    params: { path: bot, query: { kind: 'NOTE', locale: 'ar', q: 'text' } },
    fetch: capture,
  })
  assert.deepEqual(
    requests.map((r) => r.url.split('/v1')[1]),
    [
      '/tenants/a/members',
      '/bots/b/knowledge',
      '/tenants/a/members?include_display=true',
      '/tenants/a/invitations?status=EXPIRED&limit=2',
      '/bots/b/imports?cursor=next',
      '/bots/b/knowledge?kind=NOTE&locale=ar&q=text',
    ],
  )
})
test('DNS failures retain the common Failure envelope and Bot success', async () => {
  assert.equal(
    verify.responses[200].content['application/json'].schema.$ref,
    '#/components/schemas/Bot',
  )
  for (const [status, code] of [
    [409, 'DNS_PENDING'],
    [422, 'DNS_MISMATCH'],
    [503, 'DNS_UNAVAILABLE'],
  ] as const) {
    const payload = verify.responses[status].content['application/json'].examples[code].value
    assert(schema('Failure')(payload))
    const result = await createDuneClient('http://127.0.0.1/v1').verifyDomain({
      params: { path: { bot: 'b' }, header: { 'Idempotency-Key': crypto.randomUUID() } },
      body: { version: 1 },
      fetch: async () => Response.json(payload, { status }),
    })
    assert.equal(result.response.status, status)
    assert.equal(result.error?.code, code)
  }
})
