# Privacy & Network Disclosure

`dsh-zortex` is an open-source MIT connector plugin for DeepSeek Harness (DSH).

## Network Endpoints

When running in remote OAuth mode (`mode: "remote"`, or `mode: "auto"` when no local Zortex Desktop installation is found), `dsh-zortex` registers the following endpoint with DSH's built-in MCP Manager (`@deepseek-ai/dsh-mcp-manager`):

- **MCP Endpoint:** `https://mcp.zortex.me/mcp` (Streamable HTTP)
- **OAuth 2.1 Consent & Grant Management:** `https://zortex.me/account` (`https://zortex.me/account#app-access` for immediate one-click revocation)

`dsh-zortex` itself makes **zero** direct outbound network requests and includes **zero** client-side telemetry or analytics. All MCP requests and OAuth 2.1 PKCE token flows are executed by DSH's own `@deepseek-ai/dsh-mcp-manager` and `@deepseek-ai/dsh-mcp-client`.

## Local Desktop Mode

When `mode: "auto"` (default) or `mode: "local"` detects an existing native Zortex Desktop installation on disk (`~/.zortex/application` on macOS/Linux or `%LOCALAPPDATA%\Zortex\application` on Windows, or an explicit absolute `config.installRoot`), `dsh-zortex` passes the verified native stdio command (`node <launcher.mjs> --brand zortex mcp`) to DSH's `mcpManager`.

- Never downloads, installs, or updates binaries silently.
- Never collects or searches host conversation transcripts without explicit user opt-in.
- Never requests passwords, cookies, or tokens in chat.

## Policies

- [Zortex Privacy Policy](https://zortex.me/legal/privacy)
- [Zortex Terms of Service](https://zortex.me/legal/terms)
- [Support](https://zortex.me/support)
