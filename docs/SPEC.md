# Spec: Zortex on DSH Marketplace (`ZortexHQ/dsh-zortex`)

> **Methodology (via `mattpocock/skills`):** `research` (primary-source audit) -> `codebase-design` (deep modules & clean seams) -> `to-spec` + Failure-Mode Matrix -> `to-tickets` & `implement-spec` -> `tdd` (vertical slices) -> `code-review` (two-axis Standards + Spec) -> Real E2E in live `dsh` -> `writing-for-agents` (future-agent navigation).

---

## 1. Problem Statement

DeepSeek Harness (DSH) users cannot currently discover Zortex on DSH Marketplaces (`dshmarket`, `awesome-dsh-plugin.com`, `dshmarket.com`, `dsh-market-pro`, `dshplugin.org`, or DSH's built-in **Plugins -> Discover** tab) or install Zortex as a native DSH plugin.

Even if a user manually wired `https://mcp.zortex.me/mcp` into DSH today, authentication fails immediately at **three separate hardcoded callback allowlists** across two production services (`mcp.zortex.me` and `zortex.me/account`) because DSH's native MCP OAuth 2.1 client redirects to a loopback callback (`http://127.0.0.1:<port>/mcp/oauth/callback/<sha256>`), which all three sites currently reject.

---

## 2. Solution

Ship an official, zero-dependency, MIT-licensed DSH plugin (**`ZortexHQ/dsh-zortex`**) plus the synchronized OAuth loopback upgrade across **`mcp.zortex.me`** and **`zortex.me`**, distributed simultaneously through all four DSH discovery channels:

1. **Instant Direct Install (live immediately):** Prebuilt zero-build GitHub Release tarball (`dsh-zortex-0.1.0.tgz`) and `github:ZortexHQ/dsh-zortex` — installable via DSH UI **Plugins -> Add plugin** or `dsh plugin --profile <profile> add ...` with zero pnpm `allowBuilds` prompts.
2. **Instant First-Party DSH Discover Index (live immediately):** Format-1 DSH plugin market index served at `https://zortex.me/dsh/index.json` and `git+https://github.com/ZortexHQ/dsh-zortex.git` (validated against `@deepseek-ai/dsh-plugin-market-index`), pointing to the immutable tagged `v0.1.0` commit SHA.
3. **Curated & Crawled Community DSH Marketplaces (submitted immediately):**
   - Pull Request to `awesome-dsh-plugin/awesome-dsh-plugin` (`data/plugins/ZortexHQ__dsh-zortex.yml`), which powers `awesome-dsh-plugin.com`, `dshmarket.com`, and the 14.8k-star `dshmarket` in-app plugin store.
   - Public repository metadata (`dsh-plugin`, `deepseek-harness`, `deepseek-harness-plugin`, `mcp`, `zortex` topics + `screenshots.json` + raster PNG icon), auto-discovered by `awesome-dsh-plugin-pro` (`dsh-market-pro`), `dshplugin.org`, `dshplugin.dev`, `dshworks`, and `DSH-Plugins-Marketplace`.
4. **npm Auto-Listing Ready (optional 1-command follow-up):** Valid npm package metadata (`name: "dsh-zortex"`, verified `repository.url` back-reference) plus a `scripts/publish-npm.sh` wizard with `registry.npmmirror.com` sync verification so publishing to npm automatically promotes Zortex into `https://awesome-dsh-plugin.com/index.json` via `probe-npm.mjs`.

Inside DSH, `dsh-zortex` follows DeepSeek Harness's own first-party connector pattern (`@deepseek-ai/dsh-linear` + `@deepseek-ai/dsh-skill-badge`):
- Registers the `zortex` MCP server with `ctx.mcpManager` (`auto` mode detects an already-installed native Zortex Desktop runtime for zero-latency local stdio, or falls back to `https://mcp.zortex.me/mcp` Streamable HTTP with OAuth 2.1 PKCE; users can pin `mode: 'remote' | 'local' | 'auto'`).
- Registers the native **Zortex account** card on `ctx.mcpAccounts` whenever running in OAuth remote mode, giving users a first-class **Connect Zortex / Connected / Sign out / Retry** UI inside DSH's Plugins page and Connectors tab.
- Registers all 11 locked official Zortex skills (from `ZortexHQ/handbook`) directly onto `ctx.skills`.
- Adds concise model-facing Zortex guidance on `ctx.systemPrompt`.
- Degrades cleanly across `web`, `desktop`, `tui`, and `headless` profiles using optional service injections (`ctx.inject([...])`) with zero runtime npm dependencies and zero `child_process` imports.

---

## 3. User Stories

1. As a **DSH Web or DSH Desktop user without Zortex Desktop installed**, I want to install `dsh-zortex` in one click from Plugins -> Add plugin, Discover, or `dshmarket`, click **Connect Zortex**, sign in on `zortex.me/account`, and return cleanly to DSH via OAuth 2.1 loopback callback so that `mcp__zortex__*` tools appear without manual JSON editing.
2. As a **DSH Web or DSH Desktop user who already has Zortex Desktop installed**, I want `dsh-zortex` in default `auto` mode to detect my native Zortex installation (`~/.zortex/application` or `%LOCALAPPDATA%\Zortex\application`) and attach over local stdio via DSH's `mcpManager` so that I get offline, zero-latency Vault access without extra OAuth roundtrips.
3. As a **DSH user who prefers remote Local Cloud relay even on a machine with Zortex Desktop** (or who wants to pin local mode), I want to configure `mode: "remote"` or `mode: "local"` (and optional `url`, `toolLoading`, `installRoot`) in my profile patch so that transport selection is deterministic.
4. As a **DSH user in `dsh tui` or `dsh headless`** (profiles without `mcpManager` or `mcpAccounts`), I want installing `dsh-zortex` to never crash DSH on boot and still register all 11 official Zortex skills on `ctx.skills` so that my agent retains Zortex workflow guidance.
5. As a **DSH user browsing DSH's built-in Plugins -> Discover tab**, I want to add `https://zortex.me/dsh/index.json` (or `git+https://github.com/ZortexHQ/dsh-zortex.git`) and see Zortex with icon, title, bilingual description, and compatible version so that I can install it immediately without waiting for third-party queues.
6. As a **DSH user browsing `dshmarket` / `awesome-dsh-plugin.com`**, I want to see Zortex's icon, concise bilingual description, AppStore-style screenshots, clean `dsh-trust-check` capability report (zero red lines), and pinned prebuilt `.tgz` install button so that installation succeeds without pnpm build prompts.
7. As a **security-conscious DSH user or marketplace maintainer**, I want `dsh-zortex` to be readable, non-obfuscated MIT source with zero `child_process` imports, zero silent binary downloads, zero postinstall scripts, and strict RFC 8252 loopback OAuth validation so that I can audit every line in 2 minutes.
8. As a **Zortex account holder using `zortex.me/account`**, I want DSH OAuth grants to appear under **App access** with one-click revocation, while non-loopback OAuth callbacks remain strictly pinned to approved HTTPS partner hosts.
9. As a **future AI agent or Zortex engineer**, I want a concise `AGENTS.md` in `ZortexHQ/dsh-zortex`, cross-references at all three OAuth callback allowlists, and a canonical entry in remote `TsangKwunHei/chief-of-staff` so that future releases, skill syncs, and marketplace updates never drift or break one of the three layers.

---

## 4. Complete Failure-Mode & Mitigation Matrix

Every failure mode below was verified directly against primary-source code (`deepseek-ai/deepseek-harness`, `awesome-dsh-plugin`, `ZortexHQ/indra-v2`, `ZortexHQ/zortex-site`, `dsh-trust-check`).

| ID | Failure Mode | Root Cause (Primary Source) | Mitigation Designed Into System |
|---|---|---|---|
| **FM-1** | `mcp.zortex.me` rejects DSH OAuth DCR & `/authorize` with HTTP 400 `invalid_redirect_uri` | `workers/indra-mcp-gateway/src/protocol.mjs` `callbackAllowed` only lists ChatGPT, Claude, and Antigravity HTTPS callbacks; DSH sends `http://127.0.0.1:<port>/mcp/oauth/callback/<64-hex>` (`packages/mcp/mcp-client/src/oauth.ts`). | Extend `callbackAllowed(uri)` to allow strict RFC 8252 loopback HTTP URLs (`http://127.0.0.1:<port>/...`, `http://[::1]:<port>/...`, `http://localhost:<port>/...`), deploy `mcp.zortex.me`, verify live DCR + `/authorize`. |
| **FM-2** | `zortex.me/account` backend returns HTTP 502 on DSH consent load & approval | `ZortexHQ/zortex-site/app/product_mcp.py` has a **second** hardcoded `CALLBACK` regex enforced in `consent_request` and `_check_redirect`. | Add matching strict RFC 8252 loopback validator `_callback_allowed(url)` in `app/product_mcp.py`, covered by `pytest tests/test_product_mcp.py`. |
| **FM-3** | `zortex.me/account` browser UI refuses redirect back to DSH after user clicks "Allow access" | `ZortexHQ/zortex-site/app/static/account.js:385` has a **third** check (`url.protocol !== 'https:' \|\| ... \|\| url.port`) that rejects loopback `http:` and ports. | Update `account.js` to allow exact-matching loopback `http:` URLs (`url.origin + url.pathname === app.redirectUri`, valid loopback host + port, no credentials/hash) while keeping HTTPS-only no-port enforcement for non-loopback redirects; cover in `tests/account_client.test.cjs`. |
| **FM-4** | Open redirect or SSRF via sloppy loopback regex | Prefix/regex matching can be bypassed by `http://127.0.0.1.evil.com`, `http://localhost@evil.com`, fragments, backslashes, or token-in-query leaks. | Parse strictly with `URL` / `urlsplit`: `protocol === 'http:'`, exact `hostname` in `{'127.0.0.1', '[::1]', 'localhost'}`, numeric port `1..65535`, empty `username`/`password`/`hash`, clean path (`/`-rooted, no `..`, no control chars/whitespace/backslashes). Keep `partnerAllowed` CIMD outbound fetch pinned to official HTTPS hosts only (DCR uses opaque IDs, zero outbound fetch). |
| **FM-5** | `pnpm` `ERESOLVE` or runtime crash across DSH `0.2.3-alpha.4` and `0.3.0-rc.2` | `@deepseek-ai/*` peer deps without explicit prerelease tuples fail `pnpm`; runtime `@deepseek-ai/schemastery` imports drift across DSH alpha/rc builds. | Zero runtime `dependencies` and zero `@deepseek-ai/*` runtime imports. Declare `"engines": { "dsh": ">=0.2.1-rc.1 <1.0.0", "node": ">=22" }` (evaluated with `includePrerelease: true` by `app-boot/src/plugin-compatibility.ts`). Validate config with pure zero-dep JS. |
| **FM-6** | Crash or silent no-op in `dsh headless` / `dsh tui` profiles | `headless` and `tui` omit `mcpManager` and `mcpAccounts`, so hard top-level `inject = ['mcpManager', 'systemPrompt']` blocks skill registration too. | Register each integration inside its own `ctx.inject([...])` scope (`mcpManager`, `mcpAccounts`, `systemPrompt`, `skills`) so skills always load and MCP/account surfaces activate whenever the profile provides them. |
| **FM-7** | Local `auto` mode conflicts with `mcpAccounts` OAuth card | `ctx.mcpAccounts` assumes OAuth-backed servers (`startAuthorization` throws for stdio servers). | Only register `ctx.mcpAccounts` when the resolved transport is `streamable-http` with OAuth; in `local` stdio mode, `mcpManager` connects directly with no OAuth card needed. |
| **FM-8** | `dsh-trust-check` red lines or pnpm `allowBuilds` install friction | `child_process`, obfuscated bundles, or `postinstall`/`prepare` scripts trigger trust warnings and interactive pnpm build approvals. | Plain readable ESM JS, zero `child_process` (DSH's `mcpManager` launches stdio when in local mode), zero lifecycle/build scripts in `package.json`. Gate acceptance on real `npx dsh-trust-check --dir . --json` with **0 red lines**. |
| **FM-9** | `awesome-dsh-plugin` CI rejections or silent listing rot | Root `dsh.bundle` required; single YAML file only; YAML `: ` quoting; raster PNG icon (no SVG); version-pinned release `tarball:` (never `latest/download/<versioned>.tgz`); `MIN_AGE_DAYS = 1` auto-clears after 24h via `regate.yml`. | Satisfy every rule upfront, pre-validate against `awesome-dsh-plugin`'s own validation script locally, attach pinned `v0.1.0/dsh-zortex-0.1.0.tgz`, include `assets/icon.png` + `screenshots.json`, and open the PR today. |
| **FM-10** | `awesome-dsh-plugin.com/index.json` skips non-npm entries + npm `0.0.0-stage` / `npmmirror` cache bug | `awesome-dsh-plugin/scripts/lib/market-index.mjs` omits repos without npm publish; fresh npm publishes can stall on `0.0.0-stage` or stale `registry.npmmirror.com`. | Provide immediate git-SHA format-1 `index.json` at `https://zortex.me/dsh/index.json` and repo root (zero npm dependency to work today!), plus `scripts/publish-npm.sh` that verifies `registry.npmjs.org` tarball reachability and triggers `registry.npmmirror.com/<pkg>/sync`. |
| **FM-11** | DSH Desktop vs `dsh web` CLI profile confusion | `dsh plugin --profile web add ...` updates `profiles/web`, not DSH Desktop's app-managed profile. | Document In-App UI (**Plugins -> Add plugin**) first for DSH Desktop + Web, followed by CLI `--profile <name>`. |
| **FM-12** | Locked handbook skills drifting out of sync | Manual copy of skills loses parity with `ZortexHQ/handbook`. | Lock exact `handbook.lock.json` hashes + `scripts/verify-skills.mjs` checking YAML frontmatter, SHA-256 digests, and relative links in CI. |
| **FM-13** | Circular commit SHA in format-1 `index.json` | A git format-1 index must cite an exact 40-hex commit SHA; a commit cannot contain its own SHA. | Two-commit release protocol: Commit 1 (tagged `v0.1.0`) holds the complete plugin + tarball release; Commit 2 updates `index.json` (and `zortex.me/dsh/index.json`) to pin Commit 1's immutable 40-hex SHA. |
| **FM-14** | Future agents editing only 1 of the 3 OAuth allowlists or losing track of `dsh-zortex` | Split across `indra-v2`, `zortex-site`, `dsh-zortex`, and `chief-of-staff`. | Cross-pointer comments at all 3 OAuth allowlist sites, `ZortexHQ/dsh-zortex/AGENTS.md`, and canonical update in remote `TsangKwunHei/chief-of-staff`. |

---

## 5. Deep-Module Architecture & Seams (`codebase-design`)

Following `codebase-design`, every piece of complexity sits behind a **small, testable interface** at a clean seam:

1. **Loopback Callback Policy Seam** (replicated cleanly at each service's single validation function, with cross-repo sync comments):
   - `callbackAllowed(uri)` in `ZortexHQ/indra-v2` (`workers/indra-mcp-gateway/src/protocol.mjs`)
   - `_callback_allowed(uri)` in `ZortexHQ/zortex-site` (`app/product_mcp.py`)
   - `redirectAllowed(url, expectedRedirectUri, deviceOrigin)` in `ZortexHQ/zortex-site` (`app/static/account.js`)
   - **Shared Invariant:** Allows existing exact HTTPS partner callbacks **OR** strict RFC 8252 loopback `http://(127.0.0.1|[::1]|localhost):<1..65535>/<clean-path>` with empty userinfo and empty hash.

2. **`ZortexHQ/dsh-zortex` Plugin Modules (Zero Runtime Dependencies, Pure ESM):**
   - **Config & Transport Resolver (`resolveZortexConfig`, `resolveZortexTransport`)**: Accepts raw config + injected filesystem/env/platform adapter. Returns a discriminated union: either `{ transport: 'streamable-http', url, oauth: { credentialKey: 'mcp-client/zortex' }, toolLoading, useAccountCard: true }` or `{ transport: 'stdio', command, args, toolLoading, useAccountCard: false }` or `{ status: 'unavailable', reason }` (when `mode: 'local'` is forced without a valid native install). Never spawns processes or downloads binaries.
   - **Skill Provider (`createZortexSkillProvider`)**: Accepts `skillsRoot` directory, parses YAML frontmatter (`name`, `description`) with zero external YAML dependency (strict frontmatter parser for our locked skill format), returns DSH `SkillProvider` (`list` + `get` with `rank: 600`, `source: 'bundled'`), reports read failures once without crashing.
   - **Cordis Plugin Entry (`apply(ctx, rawConfig)`)**: Thin composition over the deep modules above, mounting `mcpManager`, `mcpAccounts` (only when `useAccountCard` is true), `systemPrompt`, and `skills` inside isolated `ctx.inject([...])` scopes.
   - **Market Index Builder & Validator (`buildMarketIndex`)**: Generates format-1 `index.json` pinned to an immutable 40-hex commit SHA and validates every field against DSH's format-1 grammar.

---

## 6. Testing Decisions (`tdd`)

Tests verify **external behavior at the confirmed seams**, never internal helpers, using vertical red -> green slices:

1. **Gateway OAuth Seam (`workers/indra-mcp-gateway/tests/gateway.test.mjs`)**: Real `workerd` + SQLite Durable Object tests proving DSH loopback DCR (`http://127.0.0.1:43210/mcp/oauth/callback/<64-hex>`), `[::1]` and `localhost` loopback, full authorization + token exchange + revocation, AND strict rejection of spoofed loopback hosts (`127.0.0.1.evil.com`, `https://127.0.0.1:...`, userinfo, hash, missing port, invalid port, CIMD loopback SSRF).
2. **Site Consent Seam (`tests/test_product_mcp.py` + `tests/account_client.test.cjs`)**: Real FastAPI `TestClient` + `account.js` VM harness proving loopback consent load, approval redirect, denial redirect, spoofed-host rejection, AND `GET /dsh/index.json` returning valid format-1 JSON with `200 OK` and no redirect.
3. **DSH Plugin Seams (`ZortexHQ/dsh-zortex/test/*.test.mjs`)**:
   - Transport resolution across `auto`/`remote`/`local`, macOS & Windows native layouts, malformed `indra-installation.json`, relative `installRoot` rejection, missing binary fallback.
   - Skill provider discovery & loading of all 11 locked skills + lockfile SHA-256 + link integrity.
   - Full Cordis lifecycle simulation (`web` profile with all services, `headless` profile without `mcpManager`/`mcpAccounts`, clean disposal on unload, `mcpAccounts` omitted in `local` mode and present in `remote` mode).
4. **Live End-to-End Acceptance (Non-Negotiable):**
   - `npx dsh-trust-check --dir . --json` reports **0 red lines**.
   - Real `dsh plugin --profile web add <tarball>` in a fresh isolated `DSH_HOME` succeeds with zero `allowBuilds` prompts.
   - Real `dsh --profile web --dump-config` resolves and activates `dsh-zortex` cleanly.
   - Live `https://mcp.zortex.me/register` + `/authorize` accepts a real DSH loopback callback and redirects to `https://zortex.me/account?mcp_request=...`.
   - Live `https://zortex.me/dsh/index.json` returns HTTP 200 valid format-1 JSON.

---

## 7. Out of Scope

- Enabling Cloud-L2 SaaS OAuth storage inside `mcp.zortex.me` (separate architectural decision; `dsh-zortex` automatically inherits Cloud-L2 Turn-1 onboarding with zero plugin change once `mcp.zortex.me` enables it).
- Publishing directly to `registry.npmjs.org` inside this run if npm authentication is absent (instead, we ship a ready-to-publish package + 1-command `scripts/publish-npm.sh` wizard with `npmmirror` sync).
- Obsidian / Cursor / Cline / Official MCP Registry submissions (note: our RFC 8252 loopback OAuth upgrade on `mcp.zortex.me` and `zortex.me` unblocks Cursor, VS Code, Cline, and CLI MCP clients too!).
