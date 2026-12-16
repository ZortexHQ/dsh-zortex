# AGENTS.md — `ZortexHQ/dsh-zortex`

Official public MIT DeepSeek Harness (`dsh`) plugin for Zortex. Keep this repository thin, readable, zero-dependency, and completely free of private Zortex core code or internal hostnames.

## Architecture & Invariants

- **Zero runtime dependencies & zero build step:** `package.json` ships plain ESM (`src/*.js`), declares `dsh.bundle.patch: "./cordis.patch.yml"` and `engines.dsh: ">=0.2.1-rc.1 <1.0.0"`, and omits `@deepseek-ai/*` runtime/peer deps and `postinstall`/`prepare` scripts so `dsh plugin add` never triggers `ERESOLVE` or pnpm `allowBuilds`.
- **Optional Cordis injections:** Mount `skills`, `mcpManager`, `mcpAccounts`, and `systemPrompt` inside separate `ctx.inject([...])` scopes (`src/index.js`) so `dsh headless` and `dsh tui` (which omit `mcpManager`/`mcpAccounts`) load all 11 skills cleanly. Register `mcpAccounts` only in OAuth remote mode (`plan.useAccountCard === true`).
- **Zero `child_process`:** `src/local-zortex.js` only validates an existing native Zortex Desktop install on disk and hands `{ command, args }` to DSH's `ctx.mcpManager`.
- **Zero red lines:** `npx dsh-trust-check --dir . --json` must report `0` red lines before any release.

## Cross-Repo OAuth Loopback Sync (3 Sites — Keep All 3 Identical)

DSH's native MCP OAuth client redirects to `http://<loopback>:<port>/mcp/oauth/callback/<64-hex>`. Whenever changing loopback OAuth callback rules, update all three owners together:

1. `ZortexHQ/indra-v2`: `workers/indra-mcp-gateway/src/protocol.mjs` (`callbackAllowed`) -> deploy `mcp.zortex.me` via `npx wrangler deploy --keep-vars`.
2. `ZortexHQ/zortex-site`: `app/product_mcp.py` (`_callback_allowed`) -> deploy via Railway (`main`).
3. `ZortexHQ/zortex-site`: `app/static/account.js` (consent redirect check) -> deploy via Railway (`main`).

## Release & Marketplace Protocol

Format-1 DSH `index.json` git sources require an immutable lowercase 40-hex commit SHA (a commit cannot contain its own SHA):

1. Bump `package.json` version, run `npm run verify` and `npx dsh-trust-check --dir . --json`, commit, and tag `vX.Y.Z` (records `<RELEASE_SHA>`).
2. Build `npm pack` -> `dsh-zortex-X.Y.Z.tgz` and attach it to GitHub Release `vX.Y.Z`.
3. Run `node scripts/build-index.mjs --commit <RELEASE_SHA>` -> commit `index.json` to `main`.
4. Mirror the updated `index.json` commit SHA and version in `ZortexHQ/zortex-site` (`/dsh/index.json`).
5. Update pinned `tarball:` in `awesome-dsh-plugin/awesome-dsh-plugin` (`data/plugins/ZortexHQ__dsh-zortex.yml`) when cutting a new release, or run `./scripts/publish-npm.sh` to publish to npmjs (verifies tarball download + triggers `registry.npmmirror.com` sync so `awesome-dsh-plugin.com/index.json` auto-adopts it).

## Reference Pointers

- Spec & 14-point failure-mode matrix: [docs/SPEC.md](docs/SPEC.md)
- Primary-source DSH & marketplace research: [docs/RESEARCH.md](docs/RESEARCH.md)
- Locked handbook skills verifier: `npm run verify:skills` (`handbook.lock.json` mirrors `ZortexHQ/handbook`)
- Canonical cross-repo distribution record: remote `TsangKwunHei/chief-of-staff` (`areas/indra.md` and `plans/2026-12-06-zortex-agent-distribution/README.md`)
