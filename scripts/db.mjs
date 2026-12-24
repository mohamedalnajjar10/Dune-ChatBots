import { execFileSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { chmodSync, existsSync, lstatSync, mkdirSync, writeFileSync } from 'node:fs'
import { createConnection } from 'node:net'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
process.chdir(root)
const action = process.argv[2]
if (!['up', 'check', 'down', 'status'].includes(action)) {
  throw Error('Usage: node scripts/db.mjs up|check|status|down')
}
const project = `dune-${createHash('sha256').update(root).digest('hex').slice(0, 12)}`
const port = process.env.DUNE_DB_PORT || '55432'
if (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535) throw Error('Invalid DUNE_DB_PORT')
process.env.DUNE_DB_PORT = port
const composeArgs = ['compose', '-p', project, '-f', 'compose.yaml']
function compose(...args) {
  execFileSync('docker', [...composeArgs, ...args], { stdio: 'inherit' })
}
if (action === 'up') {
  mkdirSync('.dune-local', { recursive: true, mode: 0o700 })
  const dir = lstatSync('.dune-local')
  if (!dir.isDirectory()) throw Error('Expected a local secrets directory')
  if (process.platform === 'linux' && dir.mode & 0o077) chmodSync('.dune-local', 0o700)
  const files = ['.dune-local/admin', '.dune-local/app']
  if (files.some((path) => !existsSync(path))) {
    const volumes = execFileSync(
      'docker',
      ['volume', 'ls', '-q', '--filter', `label=com.docker.compose.project=${project}`],
      { encoding: 'utf8' },
    )
    if (volumes.trim() || files.some(existsSync))
      throw Error('Incomplete secrets. Restore the original pair before starting PostgreSQL.')
    for (const path of files)
      writeFileSync(path, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 })
    // The Linux bind mount preserves host modes. Only the app file must
    // also be readable by postgres inside db. Its host directory is private.
    if (process.platform === 'linux') chmodSync('.dune-local/app', 0o444)
  }
  for (const path of files) {
    const file = lstatSync(path)
    if (!file.isFile() || !file.size) throw Error('Expected nonempty regular Compose secret files')
  }
  compose('config', '--quiet')
  compose('up', '-d', '--wait', '--wait-timeout', '100', 'db')
}
if (action === 'up' || action === 'check') {
  // PostgreSQL trusts loopback inside the container. Use the Compose service
  // address so a stale app password cannot pass the role check.
  compose(
    'exec',
    '-T',
    'db',
    'sh',
    '-ec',
    'PGPASSWORD="$(cat /run/secrets/app_password)"; export PGPASSWORD; exec psql -h db -U dune_app -d dune -X -w -v ON_ERROR_STOP=1 -c "$1"',
    'check',
    "SELECT current_database(), current_user, current_setting('server_version'), 1 / (NOT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication))::int AS restricted FROM pg_roles WHERE rolname=current_user",
  )
  const published = execFileSync('docker', [...composeArgs, 'port', 'db', '5432'], {
    encoding: 'utf8',
  }).trim()
  if (published !== `127.0.0.1:${port}`) throw Error('Unexpected database port or interface')
  await new Promise((resolve, reject) => {
    const socket = createConnection({ host: '127.0.0.1', port: Number(port) })
    socket.setTimeout(5000, () => socket.destroy(Error('Database TCP timeout')))
    socket.once('error', reject)
    socket.once('connect', () => {
      socket.destroy()
      resolve()
    })
  })
  console.log(published, 'TCP reachable')
}
if (action === 'down') compose('down')
if (action === 'status') compose('ps')
