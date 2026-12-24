import { readFileSync } from 'node:fs'
import { Miniflare } from 'miniflare'

const smoke = process.argv.includes('--smoke')
const worker = new Miniflare({
  host: '127.0.0.1',
  port: smoke ? 0 : 8787,
  cf: false,
  enableDevRegistry: false,
  workers: [
    {
      config: {
        name: 'dune-api',
        compatibilityDate: '2026-01-01',
        manifest: {
          mainModule: 'index.js',
          modules: {
            'index.js': {
              type: 'esm',
              contents: readFileSync(new URL('./dist/index.js', import.meta.url), 'utf8'),
            },
          },
        },
      },
    },
  ],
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
