import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { version as esbuildVersion, transformSync } from 'esbuild'

const api = createRequire(new URL('../apps/api/local.mjs', import.meta.url))
const workerd = createRequire(api.resolve('miniflare'))('workerd')
const version = execFileSync(workerd.default, ['--version'], { encoding: 'utf8' }).trim()
assert.equal(version.split(/\r?\n/)[0], `workerd ${workerd.compatibilityDate}`)
// The JS API checks the native binary's version during the handshake.
assert.match(transformSync('let value: number = 1', { loader: 'ts' }).code, /let value = 1/)
console.log(`Native tools OK: workerd ${workerd.version}, esbuild ${esbuildVersion}`)
