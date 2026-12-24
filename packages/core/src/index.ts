export const health = (service: 'api' | 'jobs') =>
  Response.json({ service, status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
