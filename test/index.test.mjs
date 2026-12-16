import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildMarketIndex, validateMarketIndex } from '../scripts/build-index.mjs'

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url))

test('package.json satisfies DSH bundle, compatibility, zero-dependency, and awesome-dsh-plugin invariants', () => {
  const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'dsh-zortex')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.equal(pkg.repository?.url, 'git+https://github.com/ZortexHQ/dsh-zortex.git')
  assert.ok(pkg.engines?.dsh)
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.scripts?.postinstall, undefined)
  assert.equal(pkg.scripts?.prepare, undefined)
  assert.ok(existsSync(join(REPO_ROOT, 'cordis.patch.yml')))
  assert.ok(existsSync(join(REPO_ROOT, 'icon.svg')))
  assert.ok(existsSync(join(REPO_ROOT, 'assets/icon.png')))
})

test('all 8 DSH locales and declared screenshots exist and resolve cleanly', () => {
  for (const lang of ['en', 'zh', 'ja', 'es', 'fr', 'de', 'ru', 'pt']) {
    const file = join(REPO_ROOT, 'locale', `${lang}.json`)
    assert.ok(existsSync(file), `missing locale/${lang}.json`)
    const data = JSON.parse(readFileSync(file, 'utf8'))
    assert.ok(data.meta?.title)
    assert.ok(data.meta?.description)
    assert.ok(data.meta?.detail)
    assert.ok(existsSync(join(REPO_ROOT, data.meta.detail)), `missing ${data.meta.detail}`)
  }

  const shots = JSON.parse(readFileSync(join(REPO_ROOT, 'screenshots.json'), 'utf8'))
  assert.ok(Array.isArray(shots) && shots.length >= 2)
  for (const rel of shots) {
    assert.match(rel, /^assets\/[a-z0-9-]+\.png$/)
    assert.ok(existsSync(join(REPO_ROOT, rel)), `missing screenshot ${rel}`)
  }
})

test('buildMarketIndex produces a strict format-1 DSH plugin market index with inline icon and rejects invalid commit SHAs', () => {
  const commit = 'a'.repeat(40)
  const index = buildMarketIndex({ commit, publishTimestamp: 1797387600 })
  validateMarketIndex(index)

  assert.equal(index.format, 1)
  assert.equal(index.plugins.length, 1)
  assert.equal(index.plugins[0].name, 'dsh-zortex')
  assert.match(index.plugins[0].icon, /^data:image\/svg\+xml;base64,/)
  assert.equal(index.plugins[0].metadata.keywords.includes('indra'), false)
  assert.equal(index.plugins[0].versions[0].source.type, 'git')
  assert.equal(index.plugins[0].versions[0].source.commit, commit)
  assert.equal(index.plugins[0].versions[0].source.url, 'https://github.com/ZortexHQ/dsh-zortex.git')

  assert.throws(() => buildMarketIndex({ commit: 'not-a-sha', publishTimestamp: 1797387600 }), /40-hex/i)
  assert.throws(() => buildMarketIndex({ commit: '0'.repeat(40), publishTimestamp: 1797387600 }), /non-zero/i)
})
