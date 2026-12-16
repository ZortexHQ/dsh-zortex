/**
 * Zortex plugin for DeepSeek Harness (dsh).
 *
 * Composes four optional host integrations cleanly behind `ctx.inject`:
 * - `mcpManager`: connects to local Zortex Desktop over stdio (when installed and in auto/local mode)
 *   or to https://mcp.zortex.me/mcp over Streamable HTTP with OAuth 2.1 PKCE.
 * - `mcpAccounts`: renders the native Connect / Sign out account card on the Plugins page in remote OAuth mode.
 * - `systemPrompt`: provides concise model-facing Zortex guidance.
 * - `skills`: registers all 11 locked official Zortex skills from ZortexHQ/handbook.
 */
import { fileURLToPath } from 'node:url'
import {
  ZORTEX_PACKAGE_NAME,
  ZORTEX_SERVER_NAME,
  resolveZortexConfig,
  resolveZortexTransport,
} from './config.js'
import { COPY } from './locales.js'
import { createZortexSkillProvider } from './skills.js'

export const name = ZORTEX_SERVER_NAME

const SKILLS_ROOT = fileURLToPath(new URL('../skills', import.meta.url))
const SHARED_GUIDANCE = 'Tools named `mcp__zortex__*` come from the Zortex plugin (Zortex 插件 in Chinese).'
  + ' Load the `zortex` skill before multi-step Vault searches, connector onboarding, or verified cross-app writes.'

function guidanceFor(plan) {
  if (plan.mode === 'local') {
    return `${SHARED_GUIDANCE} Connected to local Zortex Desktop; if no \`mcp__zortex__*\` tool appears, ask the user to confirm Zortex Desktop is installed and running (https://zortex.me/install).`
  }
  return `${SHARED_GUIDANCE} If no \`mcp__zortex__*\` tool appears in your tool list, Zortex is not connected yet; ask the user to click Connect Zortex on the Zortex plugin page in Plugins.`
}

export function applyZortex(ctx, rawConfig = {}, hostEnv = undefined) {
  const config = resolveZortexConfig(rawConfig, hostEnv?.platform)
  const plan = resolveZortexTransport(config, hostEnv)

  ctx.inject(['skills'], (scope) => {
    scope.skills.registerProvider((control) => createZortexSkillProvider({
      skillsRoot: SKILLS_ROOT,
      logger: scope.logger,
      invalidate: () => control.invalidate(),
    }))
  })

  ctx.inject(['mcpManager'], (scope) => {
    if (plan.status !== 'ready') {
      scope.logger?.warn?.(`dsh-zortex: ${plan.reason}`)
      return
    }
    scope.mcpManager.register(plan.serverName, plan.registration)
  })

  if (plan.status === 'ready' && plan.useAccountCard) {
    ctx.inject(['mcpManager', 'mcpAccounts'], (scope) => {
      scope.effect(
        () => scope.mcpAccounts.register({
          server: plan.serverName,
          packageName: ZORTEX_PACKAGE_NAME,
          copy: COPY,
        }),
        'zortex: Plugins page account',
      )
    })
  }

  ctx.inject(['systemPrompt'], (scope) => {
    scope.systemPrompt.section({
      name: ZORTEX_SERVER_NAME,
      order: scope.systemPrompt.getSectionOrder('MCP_SERVERS'),
      text: guidanceFor(plan),
    })
  })
}

export function apply(ctx, config = {}) {
  applyZortex(ctx, config)
}
