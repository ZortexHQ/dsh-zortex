# Zortex for DeepSeek Harness (`dsh-zortex`)

English | [中文](README.zh.md)

Official MIT-licensed [DeepSeek Harness (dsh)](https://github.com/deepseek-ai/deepseek-harness) plugin for **[Zortex](https://zortex.me)**.

Connect authorized apps, search your personal Zortex vault across email, calendar, messages, files, GitHub, and Linear, and run verified cross-app actions — with native OAuth 2.1 PKCE sign-in, automatic local Zortex Desktop detection, and all 11 official Zortex skills built in.

## Install

### Option 1: DSH Desktop & `dsh web` (In-App UI — Recommended)

> On DSH Desktop, always install via the app UI (`Plugins → Add plugin`). Running `dsh plugin --profile web add ...` installs into `profiles/web`, not Desktop's managed profile.

1. Open **Plugins → Add plugin**.
2. Paste the prebuilt release tarball URL (no build prompt):
   ```text
   https://github.com/ZortexHQ/dsh-zortex/releases/download/v0.1.0/dsh-zortex-0.1.0.tgz
   ```
   *(Or paste `github:ZortexHQ/dsh-zortex`.)*
3. Click **Install**, then **Enable now**.
4. Open the **Zortex** plugin page and click **Connect Zortex** (if not using local Zortex Desktop).

### Option 2: DSH Built-in **Plugins → Discover** Tab (Format-1 Index)

1. Open **Plugins → Experimental plugins** and turn on **Custom plugin indexes**.
2. Switch to **Discover → Add index source** and add either:
   - `https://zortex.me/dsh/index.json`
   - `git+https://github.com/ZortexHQ/dsh-zortex.git`
3. Select **Zortex** and click **Install**.

### Option 3: `dsh` CLI (`web` or custom profile)

```sh
dsh plugin --profile web add https://github.com/ZortexHQ/dsh-zortex/releases/download/v0.1.0/dsh-zortex-0.1.0.tgz
```

Replace `web` with your profile name if using a custom profile, then restart DSH.

## How It Works

| Mode (`config.mode`) | Behavior |
|---|---|
| `auto` *(default)* | Detects an existing native Zortex Desktop install (`~/.zortex/application` or `%LOCALAPPDATA%\Zortex\application`) and connects via local stdio through DSH's `mcpManager`; otherwise connects to `https://mcp.zortex.me/mcp` over Streamable HTTP with OAuth 2.1 PKCE and renders the native **Connect Zortex** card on DSH's Plugins page. |
| `remote` | Always connects to `https://mcp.zortex.me/mcp` with OAuth 2.1 PKCE (`credentialKey: "mcp-client/zortex"`) and the Plugins page account card. |
| `local` | Always attaches to local native Zortex Desktop over stdio (warns with setup link if missing; never crashes DSH). |

### Optional Configuration (`cordis.patch.yml`)

```yaml
- id: zortex
  config:
    mode: auto          # auto | remote | local
    toolLoading: on-demand  # on-demand | eager
    url: https://mcp.zortex.me/mcp
    # installRoot: /absolute/path/to/Zortex/application
```

### Bundled Skills (11 Official Skills)

Registered directly on `ctx.skills` (works across `web`, `desktop`, `tui`, and `headless` profiles):

`zortex`, `connect-and-vault`, `codemode-investigations`, `context-packs`, `decision-intelligence`, `frame-decision`, `gather-decision-evidence`, `compare-options`, `map-outcomes`, `review-decision`, `monitor-decision`.

## Security & Privacy

- **Zero runtime dependencies**, **zero `child_process` imports**, **zero postinstall scripts**, **zero obfuscation**, and **zero client-side telemetry**.
- Never downloads or installs binaries silently.
- All OAuth 2.1 sign-in, 2FA, passkeys, and per-app revocations happen in your browser at [`https://zortex.me/account#app-access`](https://zortex.me/account#app-access).
- See [PRIVACY.md](PRIVACY.md) for full network endpoint disclosures.

## Development & Verification

```sh
npm run verify
npx dsh-trust-check --dir . --json
```

## License

[MIT](LICENSE) — ZortexHQ
