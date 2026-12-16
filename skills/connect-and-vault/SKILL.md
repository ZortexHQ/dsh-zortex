---
name: connect-and-vault
description: "Check full source status, auto-connect apps on the user's behalf, handle manual sign-in fallbacks, inspect OS permissions and Vault health, and explain or configure Local Cloud remote access. Make sure to use this skill whenever a task needs an unconnected app, a source is stale or broken, OS permissions need checking, Vault sources need toggling, or the user asks about Local Cloud remote access from another device."
---

# Auto-Connect, Sources, Vault & Local Cloud

## 1. Check Real Host State First

Inspect live status before guessing or reconnecting healthy sources:
- `indra.settings { what: "status" }` and `indra.settings { what: "sources" }` — full list of connected, missing, blocked, and unavailable sources, plus any active Autopilot receipt.
- `indra.settings { what: "overview" }` — compact genre-grouped map of all connectors and detected iPhone backup apps without filling context (pass `about: "<genre|app|alias>"` to inspect both dedicated connector and backup routes).
- `indra.settings { what: "permissions" }` — OS permission grants and prioritized `grantPlan`.
- `indra.settings { what: "vault" }` — local Vault inventory and record coverage.

For broken or deferred sources (`unauthenticated`, `aborted`, `configuration_required`, `failed_precondition`), check `indra.settings { what: "sources", about: "<source>" }` for `setupReason` and read `handbook.read { topic: "connectors/recovery" }`.

## 2. Auto-Connect: ON

When a user's request needs a source that isn't connected yet (for example, `cloudflare`), connect it on the user's behalf while giving clear guide & tips as you go:
- **Single source:** Call `indra.settings { what: "connect", about: "<source>" }` and continue the returned transaction (`jobId`, `generation`, `challengeRef`).
- **Multiple sources:** Check `indra.action { name: "autopilot", params: { operation: "status" } }` first so you continue any existing run instead of spawning duplicate auth tabs or discarding progress, then coordinate via `autopilot { mode: "agent", sources: [...] }` (pass `"controller": "host"` when using host background browser tools).
- **One interactive auth at a time:** Run cleanly in the background without stealing foreground focus—competing OAuth tabs race callbacks and interrupt the user. After connecting, verify with a small bounded read (`connector.read` with `limit: 5` or a `z_catalog` check) so you can report verified data vs. a valid empty read accurately.
- **Manual fallback:** If an app needs manual sign-in, 2FA/CAPTCHA, an OS permission click, or fails to connect automatically, print the exact link or steps clearly on screen and tell the user plainly while keeping independent sources moving. Do not loop on a denied OS permission—macOS and Windows will not re-prompt once denied, so the user has to toggle it in System Settings.

(If the user explicitly asked only for a diagnosis or plan without connecting anything yet, stay read-only and present the plan.)

## 3. Vault Management

- All records, metadata, and encrypted credentials live in one local Vault directory (`~/.zortex/indra-v2` on macOS/Linux; `%LOCALAPPDATA%\Zortex\Indra` on Windows). Keep pointing at the existing Vault when troubleshooting—switching to a new empty `--root` initializes a blank Vault rather than recovering missing records.
- To enable or disable a source, inspect `indra.settings { what: "apps", about: "<query>" }` and toggle only `kind: "source"` entries via `indra.settings { what: "app.set-enabled", id: "<id>", enabled: true|false }` (foundation plugins are core modules, not user connectors). Disabling retains already-saved Vault data.
- To update Zortex locally, run `indra.settings { what: "update" }` (or `zortex update`); reload the MCP session if a later call reports `front_contract_obsolete`.

## 4. Local Cloud (Remote Access)

When a user wants to view their apps/Galaxy or connect scoped remote tools from a phone or another computer:
- Sign in at `https://zortex.me/account` on the other device.
- Linking an account alone does not expose the Vault—the local computer holding the Vault must stay online with its **Local Cloud host enabled**.
- Scoped remote grants may expose a narrower tool set than local access, and credentials remain encrypted on the local computer.

Speak in everyday human language to the user (avoid technical or Indra jargon like `SQL`, `index`, `sync`, `connectors`). For detailed recovery tables and CLI flags, read `handbook.read { topic: "connectors/agent-connections" }`, `connectors/recovery`, or `settings/vault`.
