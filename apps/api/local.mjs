import { Miniflare } from 'miniflare'

const smoke = process.argv.includes('--smoke')
const worker = new Miniflare({
  host: '127.0.0.1',
  port: smoke ? 0 : 8787,
  modules: true,
  scriptPath: 'dist/index.js',
  compatibilityDate: '2026-01-01',
})
try {
  const url = await worker.ready
  const response = await fetch(new URL('/health', url))
  if (!response.ok || (await response.json()).service !== 'api') throw Error('API health failed')
  console.log('API ready', url.origin)
  if (!smoke)
    await new Promise((resolve) => {
      process.once('SIGINT', resolve)
      process.once('SIGTERM', resolve)
    })
} finally {
  await worker.dispose()
}
