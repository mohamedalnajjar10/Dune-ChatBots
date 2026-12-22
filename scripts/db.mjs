import { randomBytes, createHash } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
process.chdir(root)
const action = process.argv[2]
if (!['up', 'check', 'down', 'status'].includes(action)) {
  throw Error('Usage: node scripts/db.mjs up|check|status|down')
}
const project = 'dune-' + createHash('sha256').update(root).digest('hex').slice(0, 12)
function compose(...args) {
  execFileSync('docker', ['compose', '-p', project, '-f', 'compose.yaml', ...args],
    { stdio: 'inherit' })
}
if (action === 'up') {
  mkdirSync('.dune-local', { recursive: true, mode: 0o700 })
  for (const key of ['admin','app']) {
    const path = '.dune-local/' + key
    if (!existsSync(path)) writeFileSync(path, randomBytes(32).toString('hex'), {flag:'wx',mode:0o600})
  }
  compose('config','--quiet')
  compose('up','-d','--wait','--wait-timeout','100','db')
}
if (action === 'up' || action === 'check') {
  compose('exec','-T','db','sh','-ec',
    'export PGPASSWORD="$(cat /run/secrets/app_password)"; exec psql -h 127.0.0.1 -U dune_app -d dune -X -v ON_ERROR_STOP=1 -c "$1"',
    'check', "SELECT current_database(), current_user, current_setting('server_version'), 1 / (NOT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole))::int AS restricted FROM pg_roles WHERE rolname=current_user")
  compose('port','db','5432')
}
if (action === 'down') compose('down')
if (action === 'status') compose('ps')
