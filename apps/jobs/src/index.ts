import { health } from '@dune/core'
// No queue binding until there is a consumer that can acknowledge real work.
export default {
  fetch(request: Request) {
    return request.method === 'GET' && new URL(request.url).pathname === '/health'
      ? health('jobs')
      : new Response(null, { status: 404 })
  },
}
