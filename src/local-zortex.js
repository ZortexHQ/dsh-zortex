import { existsSync, lstatSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { posix, win32 } from 'node:path'

const MAX_MANIFEST_BYTES = 8192
const INSTALL_HELP_URL = 'https://zortex.me/install'
const WIN32_DRIVE_ABS_RE = /^[A-Za-z]:[\\/]/

export function isAbsoluteForPlatform(value, platform = process.platform) {
  if (typeof value !== 'string' || value.length === 0) return false
  return platform === 'win32'
    ? WIN32_DRIVE_ABS_RE.test(value) || value.startsWith('\\\\')
    : posix.isAbsolute(value)
}

function isReadableFile(filePath) {
  try {
    return existsSync(filePath) && statSync(filePath).isFile()
  } catch {
    return false
  }
}

function readSmallJsonFile(filePath, label) {
  try {
    const meta = lstatSync(filePath)
    if (!meta.isFile() || meta.size > MAX_MANIFEST_BYTES) {
      return { ok: false, reason: `Unsafe ${label} file.` }
    }
    return { ok: true, data: JSON.parse(readFileSync(filePath, 'utf8')) }
  } catch {
    return { ok: false, reason: `Unreadable ${label} file.` }
  }
}

/**
 * Locate an already-installed native Zortex Desktop runtime on disk without spawning
 * or downloading anything. DSH's own mcpManager launches the verified stdio command.
 */
export function detectLocalZortex({
  installRoot,
  env = process.env,
  home = homedir(),
  platform = process.platform,
} = {}) {
  const isWin = platform === 'win32'
  const pathOps = isWin ? win32 : posix
  const base = isWin
    ? pathOps.join(env.LOCALAPPDATA || pathOps.join(home, 'AppData', 'Local'), 'Zortex')
    : pathOps.join(home, '.zortex')
  const prefix = installRoot || pathOps.join(base, 'application')

  if (!isAbsoluteForPlatform(prefix, platform)) {
    return { ok: false, reason: 'Zortex installRoot must be an absolute path for the current platform.' }
  }

  const launcher = pathOps.join(prefix, 'boot', 'launcher.mjs')
  const node = isWin
    ? pathOps.join(prefix, 'runtime', 'node.exe')
    : pathOps.join(prefix, 'runtime', 'bin', 'node')
  const marker = pathOps.join(prefix, 'native-installation.json')

  if (!isReadableFile(launcher) || !isReadableFile(node) || !isReadableFile(marker)) {
    return {
      ok: false,
      reason: `Zortex native desktop installation missing or incomplete. Install Zortex Desktop from ${INSTALL_HELP_URL} or switch mode to "remote".`,
    }
  }

  const nativeMeta = readSmallJsonFile(marker, 'Zortex native-installation.json')
  if (!nativeMeta.ok || typeof nativeMeta.data !== 'object' || nativeMeta.data === null) {
    return { ok: false, reason: nativeMeta.reason || 'Invalid Zortex native-installation.json.' }
  }

  const bindingPath = pathOps.join(base, 'indra-installation.json')
  if (existsSync(bindingPath)) {
    const saved = readSmallJsonFile(bindingPath, 'Zortex Vault binding')
    if (!saved.ok) return saved
    if (saved.data?.version !== 1 || !isAbsoluteForPlatform(saved.data.root, platform)) {
      return { ok: false, reason: 'Invalid Zortex Vault binding. Recover your Zortex installation before using local mode.' }
    }
  }

  return {
    ok: true,
    command: node,
    args: [launcher, '--brand', 'zortex', 'mcp'],
  }
}
