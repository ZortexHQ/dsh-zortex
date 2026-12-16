import { readdir, readFile } from 'node:fs/promises'
import { join, sep } from 'node:path'

// Standard precedence rank for bundled DSH skill providers (@deepseek-ai/dsh-skill).
export const BUNDLED_SKILL_RANK = 600
export const SKILL_PROVIDER_NAME = 'dsh-zortex'

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u
const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function unquoteYamlScalar(raw) {
  const value = raw.trim()
  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    try {
      return JSON.parse(value)
    } catch {
      return value.slice(1, -1)
    }
  }
  if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
    return value.slice(1, -1).replaceAll("''", "'")
  }
  return value
}

/**
 * Parse a locked SKILL.md document without external YAML dependencies.
 */
export function parseSkillDocument(raw, label) {
  const normalized = raw.startsWith('\uFEFF') ? raw.slice(1) : raw
  const match = FRONTMATTER_RE.exec(normalized)
  if (!match) {
    throw new Error(`dsh-zortex: ${label} has no YAML frontmatter`)
  }
  const fields = Object.create(null)
  const lines = match[1].split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    // Ignore indented nested YAML lines so child keys never overwrite top-level fields.
    if (/^[ \t]/.test(line)) continue
    const sepIndex = line.indexOf(':')
    if (sepIndex <= 0) continue
    const key = line.slice(0, sepIndex).trim()
    const rest = line.slice(sepIndex + 1).trim()
    if (rest === '>' || rest === '|' || rest === '>-' || rest === '|-') {
      const folded = rest.startsWith('>')
      const block = []
      while (i + 1 < lines.length && (lines[i + 1].trim() === '' || /^[ \t]+/.test(lines[i + 1]))) {
        i++
        block.push(lines[i].trim())
      }
      while (block.length > 0 && block[block.length - 1] === '') block.pop()
      fields[key] = folded
        ? block.join('\n').replace(/([^\n])\n([^\n])/g, '$1 $2').trim()
        : block.join('\n')
    } else {
      fields[key] = unquoteYamlScalar(rest)
    }
  }

  const name = fields.name
  const description = fields.description
  if (typeof name !== 'string' || !SKILL_NAME_RE.test(name)) {
    throw new Error(`dsh-zortex: ${label} has invalid or missing skill name`)
  }
  if (typeof description !== 'string' || description.length === 0) {
    throw new Error(`dsh-zortex: ${label} has no description`)
  }
  return {
    name,
    description,
    content: normalized.slice(match[0].length).trim(),
  }
}

function isPersistentReadFailure(error) {
  const code = error && typeof error === 'object' ? error.code : undefined
  return code === 'ENOENT' || code === 'ENOTDIR'
}

/**
 * Create a DeepSeek Harness SkillProvider serving Zortex's bundled official skills.
 */
export function createZortexSkillProvider({ skillsRoot, logger, invalidate = () => {} }) {
  const reportedFailures = new Map()

  function recordFailure(skillDir, error, persistent) {
    const message = String(error)
    if (reportedFailures.get(skillDir) !== message) {
      reportedFailures.set(skillDir, message)
      logger?.warn?.(`dsh-zortex: skill "${skillDir}" is unavailable: ${message}`)
    }
    return { kind: 'failed', error, persistent }
  }

  async function readSkill(skillDir, signal) {
    const filePath = join(skillsRoot, skillDir, 'SKILL.md')
    let raw
    try {
      raw = await readFile(filePath, { encoding: 'utf8', signal })
    } catch (error) {
      if (signal?.aborted) throw error
      return recordFailure(skillDir, error, isPersistentReadFailure(error))
    }
    let parsed
    try {
      parsed = parseSkillDocument(raw, filePath)
      if (parsed.name !== skillDir) {
        throw new Error(`dsh-zortex: ${filePath} declares name "${parsed.name}" inside directory "${skillDir}"`)
      }
    } catch (error) {
      return recordFailure(skillDir, error, true)
    }
    reportedFailures.delete(skillDir)
    return { kind: 'loaded', ...parsed }
  }

  return {
    name: SKILL_PROVIDER_NAME,
    async list(options = {}) {
      let entries
      try {
        entries = await readdir(skillsRoot, { withFileTypes: true })
      } catch (error) {
        if (options.signal?.aborted) throw error
        recordFailure('.', error, isPersistentReadFailure(error))
        return { candidates: [], complete: isPersistentReadFailure(error) }
      }
      const skillDirs = entries
        .filter(entry => entry.isDirectory() && SKILL_NAME_RE.test(entry.name))
        .map(entry => entry.name)
        .sort()

      const reads = await Promise.all(
        skillDirs.map(async dir => ({ dir, read: await readSkill(dir, options.signal) })),
      )
      const candidates = []
      for (const { dir, read } of reads) {
        if (read.kind !== 'loaded') continue
        const directory = join(skillsRoot, dir)
        candidates.push({
          name: read.name,
          description: read.description,
          invocation: { modelInvocable: true, userInvocable: true },
          provider: SKILL_PROVIDER_NAME,
          source: 'bundled',
          rank: BUNDLED_SKILL_RANK,
          resourceBase: { kind: 'directory', path: directory.split(sep).join('/') },
          locator: join(directory, 'SKILL.md'),
        })
      }
      return {
        candidates,
        complete: reads.every(({ read }) => read.kind === 'loaded' || read.persistent),
      }
    },
    async get(candidate, options = {}) {
      const { rank: _rank, locator: _locator, ...summary } = candidate
      const read = await readSkill(candidate.name, options.signal)
      if (read.kind !== 'loaded') {
        if (!read.persistent) throw read.error
        invalidate()
        return undefined
      }
      return {
        ...summary,
        content: read.content,
      }
    },
  }
}
