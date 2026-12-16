import { detectLocalZortex, isAbsoluteForPlatform } from './local-zortex.js'

export const ZORTEX_PACKAGE_NAME = 'dsh-zortex'
export const ZORTEX_SERVER_NAME = 'zortex'
export const ZORTEX_CREDENTIAL_KEY = 'mcp-client/zortex'
export const DEFAULT_REMOTE_URL = 'https://mcp.zortex.me/mcp'

const VALID_MODES = new Set(['auto', 'remote', 'local'])
const VALID_TOOL_LOADING = new Set(['eager', 'on-demand'])

function validateRemoteUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.trim() !== rawUrl) {
    throw new Error('dsh-zortex: config.url must be a trimmed non-empty HTTPS URL')
  }
  if (rawUrl.includes('#')) {
    throw new Error('dsh-zortex: config.url must not include a fragment')
  }
  let parsed
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('dsh-zortex: config.url must be a valid HTTPS URL')
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('dsh-zortex: config.url must use https://')
  }
  if (parsed.username || parsed.password) {
    throw new Error('dsh-zortex: config.url must not embed credentials')
  }
  return parsed.href
}

/**
 * Validate and normalize plugin configuration without external schema dependencies.
 */
export function resolveZortexConfig(raw = {}, platform = process.platform) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const mode = input.mode ?? 'auto'
  if (!VALID_MODES.has(mode)) {
    throw new Error(`dsh-zortex: invalid config.mode "${String(mode)}" (expected "auto", "remote", or "local")`)
  }
  const toolLoading = input.toolLoading ?? 'on-demand'
  if (!VALID_TOOL_LOADING.has(toolLoading)) {
    throw new Error(`dsh-zortex: invalid config.toolLoading "${String(toolLoading)}" (expected "on-demand" or "eager")`)
  }
  const url = validateRemoteUrl(input.url ?? DEFAULT_REMOTE_URL)
  let installRoot
  if (input.installRoot !== undefined && input.installRoot !== '') {
    if (!isAbsoluteForPlatform(input.installRoot, platform)) {
      throw new Error('dsh-zortex: config.installRoot must be an absolute path')
    }
    installRoot = input.installRoot
  }
  return { mode, url, toolLoading, installRoot }
}

/**
 * Decide the exact DSH mcpManager registration (local stdio or remote OAuth 2.1 Streamable HTTP).
 */
export function resolveZortexTransport(config, hostEnv = {}) {
  const remotePlan = {
    status: 'ready',
    mode: 'remote',
    serverName: ZORTEX_SERVER_NAME,
    useAccountCard: true,
    registration: {
      transport: 'streamable-http',
      url: config.url,
      oauth: { credentialKey: ZORTEX_CREDENTIAL_KEY },
      toolLoading: config.toolLoading,
    },
  }

  if (config.mode === 'remote') return remotePlan

  const local = detectLocalZortex({
    installRoot: config.installRoot,
    env: hostEnv.env,
    home: hostEnv.home,
    platform: hostEnv.platform,
  })

  if (local.ok) {
    return {
      status: 'ready',
      mode: 'local',
      serverName: ZORTEX_SERVER_NAME,
      useAccountCard: false,
      registration: {
        transport: 'stdio',
        command: local.command,
        args: local.args,
        toolLoading: config.toolLoading,
      },
    }
  }

  if (config.mode === 'local') {
    return {
      status: 'unavailable',
      mode: 'local',
      reason: local.reason,
    }
  }

  return remotePlan
}
