import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url))
const COMMIT_RE = /^[0-9a-f]{40}$/
const ZERO_COMMIT_RE = /^0{40}$/
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const INLINE_ICON_RE = /^data:image\/(?:svg\+xml|png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/

function readInlineIcon(repoRoot) {
  const svg = readFileSync(join(repoRoot, 'icon.svg'))
  return `data:image/svg+xml;base64,${svg.toString('base64')}`
}

export function buildMarketIndex({
  commit,
  publishTimestamp = Math.floor(Date.now() / 1000),
  pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')),
  repoRoot = REPO_ROOT,
}) {
  if (typeof commit !== 'string' || !COMMIT_RE.test(commit) || ZERO_COMMIT_RE.test(commit)) {
    throw new Error('dsh-zortex: git market index source requires a non-zero lowercase 40-hex commit SHA')
  }
  if (!Number.isInteger(publishTimestamp) || publishTimestamp <= 0) {
    throw new Error('dsh-zortex: publishTimestamp must be a positive integer (Unix seconds)')
  }

  return {
    format: 1,
    title: { en: 'Zortex Official Plugins', zh: 'Zortex 官方插件市场' },
    description: {
      en: 'Official DeepSeek Harness plugins from ZortexHQ.',
      zh: 'ZortexHQ 官方 DeepSeek Harness 插件订阅源。',
    },
    metadata: {
      categories: {
        memory: { title: { en: 'Memory & Context', zh: '记忆与上下文' } },
      },
      labels: {
        official: { title: { en: 'Official', zh: '官方' } },
        mcp: { title: { en: 'MCP', zh: 'MCP' } },
      },
      sortKeys: {},
    },
    plugins: [
      {
        name: pkg.name,
        title: { en: 'Zortex', zh: 'Zortex' },
        description: {
          en: 'Connect authorized apps, search your personal Zortex vault, and run verified cross-app actions via OAuth 2.1 or local Zortex Desktop.',
          zh: '通过 OAuth 2.1 或本地 Zortex Desktop 连接已授权应用、检索个人 Vault，并执行可验证的跨应用操作。',
        },
        // Inline data URL works for both https://zortex.me/dsh/index.json and git+https://... Discover sources.
        icon: readInlineIcon(repoRoot),
        author: 'ZortexHQ',
        homepage: 'https://zortex.me',
        repository: { url: 'https://github.com/ZortexHQ/dsh-zortex' },
        metadata: {
          category: 'memory',
          keywords: pkg.keywords,
          labels: ['official', 'mcp'],
          sortKeys: {},
        },
        versions: [
          {
            version: pkg.version,
            publishTimestamp,
            source: {
              type: 'git',
              url: 'https://github.com/ZortexHQ/dsh-zortex.git',
              commit,
            },
            engines: { dsh: pkg.engines.dsh },
          },
        ],
      },
    ],
  }
}

export function validateMarketIndex(index) {
  if (index?.format !== 1) throw new Error('index.format must be 1')
  if (!index.title?.en) throw new Error('index.title.en is required')
  if (!Array.isArray(index.plugins) || index.plugins.length === 0) {
    throw new Error('index.plugins must be non-empty')
  }
  const categories = new Set(Object.keys(index.metadata?.categories ?? {}))
  const labels = new Set(Object.keys(index.metadata?.labels ?? {}))
  for (const plugin of index.plugins) {
    if (!plugin.name || !Array.isArray(plugin.versions) || plugin.versions.length === 0) {
      throw new Error(`invalid plugin entry: ${plugin?.name}`)
    }
    if (!plugin.title?.en || !plugin.description?.en) {
      throw new Error(`plugin ${plugin.name} requires localized title.en and description.en`)
    }
    if (typeof plugin.icon !== 'string' || (!plugin.icon.startsWith('https://') && !INLINE_ICON_RE.test(plugin.icon))) {
      throw new Error(`plugin ${plugin.name} icon must be an absolute https:// URL or inline base64 data:image URL`)
    }
    if (typeof plugin.homepage !== 'string' || !plugin.homepage.startsWith('https://')) {
      throw new Error(`plugin ${plugin.name} homepage must be an https:// URL`)
    }
    if (plugin.metadata?.category && !categories.has(plugin.metadata.category)) {
      throw new Error(`undeclared category: ${plugin.metadata.category}`)
    }
    for (const label of plugin.metadata?.labels ?? []) {
      if (!labels.has(label)) throw new Error(`undeclared label: ${label}`)
    }
    for (const v of plugin.versions) {
      if (typeof v.version !== 'string' || !SEMVER_RE.test(v.version)) {
        throw new Error(`invalid semver version for ${plugin.name}: ${v.version}`)
      }
      if (!Number.isInteger(v.publishTimestamp) || v.publishTimestamp <= 0) {
        throw new Error(`invalid publishTimestamp for ${plugin.name}@${v.version}`)
      }
      if (typeof v.engines?.dsh !== 'string' || v.engines.dsh.trim() === '') {
        throw new Error(`missing engines.dsh for ${plugin.name}@${v.version}`)
      }
      if (v.source?.type === 'git') {
        if (!/^https:\/\/.+\.git$/.test(v.source.url) || !COMMIT_RE.test(v.source.commit) || ZERO_COMMIT_RE.test(v.source.commit)) {
          throw new Error(`invalid git source for ${plugin.name}@${v.version}`)
        }
      } else {
        throw new Error(`unsupported source type for ${plugin.name}@${v.version}`)
      }
    }
  }
  return true
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const indexPath = join(REPO_ROOT, 'index.json')
  if (args.includes('--check')) {
    if (!existsSync(indexPath)) {
      throw new Error('index.json is missing; run node scripts/build-index.mjs --commit <40-hex-sha>')
    }
    const parsed = JSON.parse(readFileSync(indexPath, 'utf8'))
    validateMarketIndex(parsed)
    console.log(`Validated format-1 index.json (${parsed.plugins.length} plugin)`)
  } else {
    const commitIdx = args.indexOf('--commit')
    const tsIdx = args.indexOf('--timestamp')
    const commit = commitIdx >= 0 ? args[commitIdx + 1] : undefined
    const publishTimestamp = tsIdx >= 0 ? Number(args[tsIdx + 1]) : Math.floor(Date.now() / 1000)
    const index = buildMarketIndex({ commit, publishTimestamp })
    validateMarketIndex(index)
    writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n')
    console.log(`Wrote ${indexPath}`)
  }
}
