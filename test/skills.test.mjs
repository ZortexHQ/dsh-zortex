import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BUNDLED_SKILL_RANK, createZortexSkillProvider, parseSkillDocument } from '../src/skills.js'
import { verifyLockedSkills } from '../scripts/verify-skills.mjs'

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url))
const SKILLS_ROOT = join(REPO_ROOT, 'skills')

test('parseSkillDocument parses plain, quoted, BOM, nested-YAML, and block-scalar frontmatter cleanly', () => {
  const plain = parseSkillDocument('\uFEFF---\nname: alpha\ndescription: Plain description.\nmetadata:\n  name: ignored-nested\n---\n\n# Body\nHello', 'alpha/SKILL.md')
  assert.deepEqual(plain, { name: 'alpha', description: 'Plain description.', content: '# Body\nHello' })

  const quoted = parseSkillDocument('---\nname: beta\ndescription: "Quoted: with \\"quotes\\" inside."\n---\n\nBody text', 'beta/SKILL.md')
  assert.deepEqual(quoted, { name: 'beta', description: 'Quoted: with "quotes" inside.', content: 'Body text' })

  const block = parseSkillDocument('---\nname: gamma\ndescription: |\n  "Keep literal quotes"\n\n  Second paragraph.\n---\n\nBody', 'gamma/SKILL.md')
  assert.equal(block.description, '"Keep literal quotes"\n\nSecond paragraph.')

  assert.throws(() => parseSkillDocument('# No frontmatter', 'bad/SKILL.md'), /frontmatter/i)
})

test('createZortexSkillProvider lists and loads all 11 locked Zortex skills', async () => {
  const warnings = []
  const provider = createZortexSkillProvider({
    skillsRoot: SKILLS_ROOT,
    logger: { warn: msg => warnings.push(msg) },
  })
  assert.equal(provider.name, 'dsh-zortex')

  const { candidates, complete } = await provider.list({})
  assert.equal(complete, true)
  assert.equal(warnings.length, 0)
  assert.equal(candidates.length, 11)

  const names = candidates.map(c => c.name).sort()
  assert.ok(names.includes('zortex'))
  assert.ok(names.includes('connect-and-vault'))
  assert.ok(names.includes('codemode-investigations'))
  assert.ok(names.includes('decision-intelligence'))

  const zortex = candidates.find(c => c.name === 'zortex')
  assert.equal(zortex.rank, BUNDLED_SKILL_RANK)
  assert.equal(zortex.source, 'bundled')
  assert.equal(zortex.provider, 'dsh-zortex')
  assert.equal(zortex.description.startsWith('"'), false)
  assert.deepEqual(zortex.invocation, { modelInvocable: true, userInvocable: true })

  const loaded = await provider.get(zortex, {})
  assert.ok(loaded)
  assert.equal(loaded.name, 'zortex')
  assert.match(loaded.content, /Zortex connector requests/)
  assert.equal(loaded.content.startsWith('---'), false)
})

test('createZortexSkillProvider isolates corrupt skill files without crashing and warns once', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-zortex-skills-'))
  try {
    mkdirSync(join(dir, 'good'), { recursive: true })
    mkdirSync(join(dir, 'broken'), { recursive: true })
    writeFileSync(join(dir, 'good', 'SKILL.md'), '---\nname: good\ndescription: Works fine.\n---\n\n# Good\n')
    writeFileSync(join(dir, 'broken', 'SKILL.md'), 'not valid frontmatter')

    const warnings = []
    let invalidated = 0
    const provider = createZortexSkillProvider({
      skillsRoot: dir,
      logger: { warn: msg => warnings.push(msg) },
      invalidate: () => { invalidated++ },
    })

    const first = await provider.list({})
    assert.equal(first.complete, true)
    assert.deepEqual(first.candidates.map(c => c.name), ['good'])
    assert.equal(warnings.length, 1)

    // Listing again does not spam the same warning.
    await provider.list({})
    assert.equal(warnings.length, 1)

    // Loading a deleted skill invalidates and returns undefined.
    rmSync(join(dir, 'good', 'SKILL.md'))
    const missing = await provider.get(first.candidates[0], {})
    assert.equal(missing, undefined)
    assert.equal(invalidated, 1)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('handbook.lock.json matches every packaged skill file and internal links resolve', () => {
  const result = verifyLockedSkills(REPO_ROOT)
  assert.equal(result.ok, true)
  assert.ok(result.checkedFiles >= 11)
})
