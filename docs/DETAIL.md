# Zortex for DeepSeek Harness

Search your personal Zortex vault across authorized apps (email, calendar, messages, files, GitHub, Linear, and local trails), inspect live connector health, and run verified cross-app actions with explicit operation receipts.

## How it connects

- **Auto mode (default):** Attaches directly to your local native Zortex Desktop runtime over stdio if installed on this machine; otherwise connects to `https://mcp.zortex.me/mcp` using OAuth 2.1 PKCE with one-click sign-in from the **Connect Zortex** card on this page.
- **Bundled official skills:** Registers all 11 locked Zortex skills (`zortex`, `connect-and-vault`, `codemode-investigations`, `context-packs`, `decision-intelligence`, and decision sub-skills) directly onto DSH's skill registry.

## Suggested prompts

- Which apps are connected in my Zortex vault right now, and which sources can I connect?
- Search my recent emails, calendar events, and project issues to summarize today's follow-ups with citations.
- Help me connect Gmail, GitHub, and Linear, then verify which sources return live data.

## Privacy & desktop setup

- Manage or revoke OAuth access anytime at [zortex.me/account#app-access](https://zortex.me/account#app-access).
- Need Zortex Desktop for local device sources? See [zortex.me/install](https://zortex.me/install).
