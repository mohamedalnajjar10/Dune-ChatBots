import { serve } from '@hono/node-server'
import { simulator } from './simulator.ts'

serve({ fetch: simulator().fetch, hostname: '127.0.0.1', port: 8788 }, () =>
  console.log('Synthetic only · http://127.0.0.1:8788/v1'),
)
