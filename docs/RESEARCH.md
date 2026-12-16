# Primary-Source Research: DSH Plugin & Marketplace Architecture

All facts below were verified directly from upstream source code on 2026-12-16 (no secondary blogs or assumptions).

## 1. DeepSeek Harness (`deepseek-ai/deepseek-harness`)

- **Bundle manifest (`docs/user/develop/basic/publish.md`):** Installable bundles declare `dsh.bundle.patch` pointing to `cordis.patch.yml`. A `dsh.client`-only package is not installable.
- **Compatibility (`packages/boot/app-boot/src/plugin-compatibility.ts`):** When `engines.dsh` is declared, `evaluatePluginCompatibility` checks it alone with `semver.satisfies(runtimeVersion, range, { includePrerelease: true })` and ignores peer ranges.
- **Native MCP connector pattern (`packages/connector/linear/src/index.ts`, `packages/mcp/mcp-manager/src/index.ts`, `packages/mcp/mcp-account/README.md`):**
  - `ctx.mcpManager.register('zortex', { transport: 'streamable-http', url, oauth: { credentialKey: 'mcp-client/zortex' }, toolLoading })` registers the managed server (verified identical on both `dsh-v0.2.3-alpha.4` and `dsh-v0.3.0-rc.2`).
  - `ctx.mcpAccounts.register({ server: 'zortex', packageName: 'dsh-zortex', copy })` attaches the native **Connect / Connected / Sign out / Retry** section to the bundle's Plugins page.
  - `ctx.skills.registerProvider(...)` with `source: 'bundled'`, `rank: 600` (`BUNDLED_SKILL_RANK`) publishes packaged skills (`packages/skill/skill-office/src/index.ts`, `packages/experimental/skill-badge/src/index.ts`).
- **OAuth 2.1 callback URI (`packages/mcp/mcp-client/src/oauth.ts`):** DSH builds `redirectUri = webServer.getOrigin() + '/mcp/oauth/callback/' + sha256(credentialKey)` and sends DCR metadata `{ client_name: 'DeepSeek Harness', redirect_uris: [redirectUri], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' }`.
- **Format-1 Plugin Market Index (`docs/user/guide/plugin-market.md`, `packages/util/plugin-market-index/src/types.ts`, `src/source.ts`):**
  - Served as zero-redirect 2xx UTF-8 JSON (`https://zortex.me/dsh/index.json`) or directly from a Git repo (`git+https://github.com/ZortexHQ/dsh-zortex.git`).
  - Version sources are either `{ type: 'npm' }` or `{ type: 'git', url: 'https://....git', commit: '<40-hex>' }`.

## 2. DSH Community Marketplaces

- **`awesome-dsh-plugin/awesome-dsh-plugin` (26.7k★, feeds `awesome-dsh-plugin.com`, `dshmarket.com`, and `dsh-market/dsh-market` 14.8k★):**
  - Submission is a single PR file `data/plugins/<owner>__<repo>.yml` (never hand-edit generated READMEs).
  - Automated checks (`scripts/check-submission.mjs`): root/subpath `package.json` declares `dsh.bundle`, `MIN_AGE_DAYS = 1` (auto-re-scanned by `regate.yml`), raster PNG `icon:` hosted on GitHub (no SVG), version-pinned `tarball:` `.tgz` on GitHub Releases, `screenshots.json` next to `package.json`.
  - Capability scan (`scripts/probe-capabilities.mjs`): runs `dsh-trust-check` (`liuwenji007/dsh-trust-check`).
  - Format-1 Discover feed (`scripts/lib/market-index.mjs` + `scripts/probe-npm.mjs`): auto-adopts entries once published on npmjs whose `repository.url` matches the GitHub repo back-reference.
- **`bruc3van/awesome-dsh-plugin-pro` (`dsh-market-pro`), `dshworks/awesome-dsh-plugins`, `dshplugin.org`, `dshplugin.dev`, `DSH-Plugins-Marketplace`:**
  - Auto-discover public GitHub repos with topic `dsh-plugin` (plus `deepseek-harness`, `deepseek-harness-plugin`) and non-empty GitHub description.

## 3. Zortex OAuth Callback Allowlists (3 Synchronized Owners)

1. `ZortexHQ/indra-v2`: `workers/indra-mcp-gateway/src/protocol.mjs` (`callbackAllowed`)
2. `ZortexHQ/zortex-site`: `app/product_mcp.py` (`_callback_allowed`)
3. `ZortexHQ/zortex-site`: `app/static/account.js` (browser consent redirect check)
