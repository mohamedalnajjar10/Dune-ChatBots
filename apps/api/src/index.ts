import { health } from '@dune/core'
import { Hono } from 'hono'

const app = new Hono()
app.get('/health', () => health('api'))
export default app
