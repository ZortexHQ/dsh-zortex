import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseSkillDocument } from '../src/skills.js'

function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

function walkFiles(root, prefix = '') {
  const files = new Map()
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      for (const [k, v] of walkFiles(root, rel)) files.set(k, v)
    } else if (entry.isFile()) {
      const text = readFileSync(join(root, rel), 'utf8').replaceAll('\r\n', '\n')
      files.set(rel, text)
    }
  }
  return files
}

export function verifyLockedSkills(repoRoot = fileURLToPath(new URL('../', import.meta.url))) {
  const lock = JSON.parse(readFileSync(join(repoRoot, 'handbook.lock.json'), 'utf8'))
  const actualFiles = walkFiles(join(repoRoot, 'skills'))
  const expectedKeys = Object.keys(lock.files).sort()
  const actualKeys = [...actualFiles.keys()].sort()

  if (expectedKeys.length !== actualKeys.length || expectedKeys.some((k, i) => k !== actualKeys[i])) {
    throw new Error(`Locked skill file mismatch: expected ${expectedKeys.length}, found ${actualKeys.length}`)
  }

  for (const rel of expectedKeys) {
    const content = actualFiles.get(rel)
    const digest = sha256(content)
    if (digest !== lock.files[rel]) {
      throw new Error(`Skill hash mismatch for skills/${rel}: expected ${lock.files[rel]}, got ${digest}`)
    }
    if (rel.endsWith('/SKILL.md')) {
      parseSkillDocument(content, `skills/${rel}`)
    }
    for (const [, inline, ref] of content.matchAll(/\]\(([^)\s]+)\)|^\[[^\]\n]+\]:\s+(\S+)/gm)) {
      const href = inline ?? ref
      if (/^(?:https?:|indra:|#)/.test(href)) continue
      const target = posix.join(posix.dirname(rel), decodeURIComponent(href.split(/[?#]/)[0]))
      if (!actualFiles.has(target)) {
        throw new Error(`Broken relative link in skills/${rel} -> ${href}`)
      }
    }
  }

  return { ok: true, revision: lock.revision, checkedFiles: expectedKeys.length }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = verifyLockedSkills()
  console.log(`Verified ${result.checkedFiles} locked skill files (handbook ${result.revision.slice(0, 12)})`)
}
