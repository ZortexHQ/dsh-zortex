import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  DEFAULT_REMOTE_URL,
  ZORTEX_CREDENTIAL_KEY,
  ZORTEX_SERVER_NAME,
  resolveZortexConfig,
  resolveZortexTransport,
} from '../src/config.js'

function createFakeNativeInstall(root, { platform = 'darwin', binding = undefined } = {}) {
  const base = platform === 'win32' ? join(root, 'AppData', 'Local', 'Zortex') : join(root, '.zortex')
  const app = join(base, 'application')
  mkdirSync(join(app, 'boot'), { recursive: true })
  mkdirSync(join(app, 'runtime', platform === 'win32' ? '' : 'bin'), { recursive: true })
  writeFileSync(join(app, 'boot', 'launcher.mjs'), '// launcher\n')
  writeFileSync(join(app, 'runtime', platform === 'win32' ? 'node.exe' : 'bin/node'), '')
  writeFileSync(join(app, 'native-installation.json'), JSON.stringify({ version: 1 }))
  if (binding !== undefined) {
    writeFileSync(join(base, 'indra-installation.json'), typeof binding === 'string' ? binding : JSON.stringify(binding))
  }
  return { base, app }
}

test('resolveZortexConfig applies safe defaults and rejects unsafe overrides', () => {
  assert.deepEqual(resolveZortexConfig(), {
    mode: 'auto',
    url: DEFAULT_REMOTE_URL,
    toolLoading: 'on-demand',
    installRoot: undefined,
  })
  assert.deepEqual(resolveZortexConfig({ mode: 'remote', toolLoading: 'eager' }), {
    mode: 'remote',
    url: DEFAULT_REMOTE_URL,
    toolLoading: 'eager',
    installRoot: undefined,
  })
  assert.throws(() => resolveZortexConfig({ mode: 'bogus' }), /mode/i)
  assert.throws(() => resolveZortexConfig({ toolLoading: 'lazy' }), /toolLoading/i)
  assert.throws(() => resolveZortexConfig({ url: 'http://mcp.zortex.me/mcp' }), /https/i)
  assert.throws(() => resolveZortexConfig({ url: 'https://mcp.zortex.me/mcp#' }), /fragment/i)
  assert.throws(() => resolveZortexConfig({ url: ' https://mcp.zortex.me/mcp ' }), /trimmed/i)
  assert.throws(() => resolveZortexConfig({ url: 'https://user:pass@mcp.zortex.me/mcp' }), /credentials/i)
  assert.throws(() => resolveZortexConfig({ installRoot: 'relative/path' }), /absolute/i)
  assert.throws(() => resolveZortexConfig({ installRoot: '/posix/path' }, 'win32'), /absolute/i)
  assert.equal(resolveZortexConfig({ installRoot: 'C:\\Zortex\\app' }, 'win32').installRoot, 'C:\\Zortex\\app')
})

test('auto mode selects remote OAuth 2.1 when no local Zortex Desktop install exists', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-empty-'))
  try {
    const plan = resolveZortexTransport(resolveZortexConfig(), { home, env: {}, platform: 'darwin' })
    assert.deepEqual(plan, {
      status: 'ready',
      mode: 'remote',
      serverName: ZORTEX_SERVER_NAME,
      useAccountCard: true,
      registration: {
        transport: 'streamable-http',
        url: DEFAULT_REMOTE_URL,
        oauth: { credentialKey: ZORTEX_CREDENTIAL_KEY },
        toolLoading: 'on-demand',
      },
    })
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('auto mode selects local native stdio when complete Zortex Desktop installation exists on POSIX', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-darwin-'))
  try {
    const vaultRoot = join(home, 'vault')
    const { app } = createFakeNativeInstall(home, {
      platform: 'darwin',
      binding: { version: 1, root: vaultRoot },
    })
    const plan = resolveZortexTransport(resolveZortexConfig({ mode: 'auto' }, 'darwin'), { home, env: {}, platform: 'darwin' })
    assert.equal(plan.status, 'ready')
    assert.equal(plan.mode, 'local')
    assert.equal(plan.useAccountCard, false)
    assert.equal(plan.registration.transport, 'stdio')
    assert.equal(plan.registration.command, join(app, 'runtime', 'bin/node'))
    assert.deepEqual(plan.registration.args, [join(app, 'boot', 'launcher.mjs'), '--brand', 'zortex', 'mcp'])
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('remote mode ignores an installed local Zortex Desktop and uses OAuth 2.1', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-remote-'))
  try {
    createFakeNativeInstall(home, { platform: 'darwin' })
    const plan = resolveZortexTransport(resolveZortexConfig({ mode: 'remote' }), { home, env: {}, platform: 'darwin' })
    assert.equal(plan.status, 'ready')
    assert.equal(plan.mode, 'remote')
    assert.equal(plan.useAccountCard, true)
    assert.equal(plan.registration.transport, 'streamable-http')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('local mode reports actionable unavailable state instead of crashing when install is missing or Vault binding is invalid', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-local-err-'))
  try {
    const missing = resolveZortexTransport(resolveZortexConfig({ mode: 'local' }), { home, env: {}, platform: 'darwin' })
    assert.equal(missing.status, 'unavailable')
    assert.match(missing.reason, /zortex\.me\/install/)

    createFakeNativeInstall(home, { platform: 'darwin', binding: { version: 1, root: 'relative-unsafe' } })
    const invalid = resolveZortexTransport(resolveZortexConfig({ mode: 'local' }), { home, env: {}, platform: 'darwin' })
    assert.equal(invalid.status, 'unavailable')
    assert.match(invalid.reason, /binding/i)

    // In auto mode, a broken local binding falls back safely to remote OAuth instead of failing startup.
    const autoFallback = resolveZortexTransport(resolveZortexConfig({ mode: 'auto' }), { home, env: {}, platform: 'darwin' })
    assert.equal(autoFallback.status, 'ready')
    assert.equal(autoFallback.mode, 'remote')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})
