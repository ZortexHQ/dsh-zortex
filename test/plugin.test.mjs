import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { applyZortex, name } from '../src/index.js'
import { COPY } from '../src/locales.js'

function createMockContext(availableServices = ['mcpManager', 'mcpAccounts', 'systemPrompt', 'skills']) {
  const services = new Set(availableServices)
  const state = {
    mcpRegistrations: [],
    accountRegistrations: [],
    accountDisposed: 0,
    promptSections: [],
    skillProviders: [],
    warnings: [],
  }

  const scope = {
    logger: { warn: msg => state.warnings.push(msg) },
    mcpManager: {
      register(serverName, entry) {
        state.mcpRegistrations.push({ serverName, entry })
        return () => {}
      },
    },
    mcpAccounts: {
      register(reg) {
        state.accountRegistrations.push(reg)
        return () => { state.accountDisposed++ }
      },
    },
    systemPrompt: {
      getSectionOrder(key) {
        assert.equal(key, 'MCP_SERVERS')
        return 400
      },
      section(sec) {
        state.promptSections.push(sec)
      },
    },
    skills: {
      registerProvider(factory) {
        const provider = factory({ invalidate() {} })
        state.skillProviders.push(provider)
      },
    },
    effects: [],
    effect(fn) {
      const dispose = fn()
      if (typeof dispose === 'function') this.effects.push(dispose)
    },
  }

  const ctx = {
    logger: scope.logger,
    inject(deps, callback) {
      if (deps.every(dep => services.has(dep))) {
        callback(scope)
      }
    },
    dispose() {
      for (const fn of scope.effects) fn()
    },
  }

  return { ctx, state }
}

test('plugin exports canonical name and full 8-language McpAccountCopy', () => {
  assert.equal(name, 'zortex')
  for (const lang of ['zh', 'en', 'ja', 'es', 'fr', 'de', 'ru', 'pt']) {
    assert.ok(COPY.title[lang])
    assert.ok(COPY.connect[lang])
    assert.ok(COPY.activation.title[lang])
    assert.ok(COPY.activation.body[lang])
    assert.ok(COPY.detail.disconnected[lang])
    assert.ok(COPY.detail.connected[lang])
    assert.ok(COPY.signOut.title[lang])
    assert.ok(COPY.notice.connected[lang])
  }
})

test('web/desktop profile without local Zortex registers remote OAuth MCP, Plugins account card, prompt guidance, and 11 skills', async () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-web-'))
  try {
    const { ctx, state } = createMockContext(['mcpManager', 'mcpAccounts', 'systemPrompt', 'skills'])
    applyZortex(ctx, {}, { home, env: {}, platform: 'darwin' })

    assert.equal(state.mcpRegistrations.length, 1)
    assert.equal(state.mcpRegistrations[0].serverName, 'zortex')
    assert.equal(state.mcpRegistrations[0].entry.transport, 'streamable-http')
    assert.equal(state.mcpRegistrations[0].entry.url, 'https://mcp.zortex.me/mcp')
    assert.deepEqual(state.mcpRegistrations[0].entry.oauth, { credentialKey: 'mcp-client/zortex' })

    assert.equal(state.accountRegistrations.length, 1)
    assert.equal(state.accountRegistrations[0].server, 'zortex')
    assert.equal(state.accountRegistrations[0].packageName, 'dsh-zortex')

    assert.equal(state.promptSections.length, 1)
    assert.match(state.promptSections[0].text, /mcp__zortex__\*/)

    assert.equal(state.skillProviders.length, 1)
    const listed = await state.skillProviders[0].list({})
    assert.equal(listed.candidates.length, 11)

    ctx.dispose()
    assert.equal(state.accountDisposed, 1)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('web/desktop profile with installed local Zortex Desktop registers stdio MCP and omits OAuth account card', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-local-'))
  try {
    const app = join(home, '.zortex', 'application')
    mkdirSync(join(app, 'boot'), { recursive: true })
    mkdirSync(join(app, 'runtime', 'bin'), { recursive: true })
    writeFileSync(join(app, 'boot', 'launcher.mjs'), '')
    writeFileSync(join(app, 'runtime', 'bin', 'node'), '')
    writeFileSync(join(app, 'native-installation.json'), '{}')

    const { ctx, state } = createMockContext(['mcpManager', 'mcpAccounts', 'systemPrompt', 'skills'])
    applyZortex(ctx, { mode: 'auto' }, { home, env: {}, platform: 'darwin' })

    assert.equal(state.mcpRegistrations.length, 1)
    assert.equal(state.mcpRegistrations[0].entry.transport, 'stdio')
    assert.equal(state.accountRegistrations.length, 0)
    assert.equal(state.skillProviders.length, 1)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('headless/tui profile without mcpManager or mcpAccounts still registers skills cleanly without crashing', async () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-headless-'))
  try {
    const { ctx, state } = createMockContext(['skills'])
    applyZortex(ctx, {}, { home, env: {}, platform: 'darwin' })

    assert.equal(state.mcpRegistrations.length, 0)
    assert.equal(state.accountRegistrations.length, 0)
    assert.equal(state.skillProviders.length, 1)
    assert.equal(state.warnings.length, 0)
    const listed = await state.skillProviders[0].list({})
    assert.equal(listed.candidates.length, 11)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('forced local mode without native installation warns cleanly instead of crashing DSH', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-missing-'))
  try {
    const { ctx, state } = createMockContext(['mcpManager', 'mcpAccounts', 'systemPrompt', 'skills'])
    applyZortex(ctx, { mode: 'local' }, { home, env: {}, platform: 'darwin' })

    assert.equal(state.mcpRegistrations.length, 0)
    assert.equal(state.accountRegistrations.length, 0)
    assert.equal(state.warnings.length, 1)
    assert.match(state.warnings[0], /zortex\.me\/install/)
    assert.equal(state.skillProviders.length, 1)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('apply handles null config and never registers mcpAccounts without mcpManager', () => {
  const home = mkdtempSync(join(tmpdir(), 'dsh-zortex-null-'))
  try {
    const { ctx, state } = createMockContext(['mcpAccounts', 'skills'])
    applyZortex(ctx, null, { home, env: {}, platform: 'darwin' })
    assert.equal(state.accountRegistrations.length, 0)
    assert.equal(state.skillProviders.length, 1)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})
