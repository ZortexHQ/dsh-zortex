# DeepSeek Harness 的 Zortex 插件

跨已授权应用（邮件、日历、消息、文件、GitHub、Linear 及本地设备上下文）检索你的个人 Zortex Vault，查看连接器实时状态，并执行带操作回执的跨应用操作。

## 连接方式

- **自动模式（默认）：** 如本机已安装原生 Zortex Desktop，则直接通过本地 stdio 连接；否则通过 OAuth 2.1 PKCE 连接到 `https://mcp.zortex.me/mcp`，可在本页直接点击 **连接 Zortex** 完成授权。
- **内置官方技能：** 自动向 DSH 注册全部 11 项官方锁定的 Zortex 技能（`zortex`、`connect-and-vault`、`codemode-investigations`、`context-packs`、`decision-intelligence` 等）。

## 推荐提示词

- 我当前的 Zortex Vault 连接了哪些应用，还可以连接哪些数据源？
- 检索我最近的邮件、日历与项目议题，带引用总结今天需要跟进的事项。
- 帮我连接 Gmail、GitHub 和 Linear，并验证哪些数据源能返回实时数据。

## 隐私与桌面端安装

- 随时在 [zortex.me/account#app-access](https://zortex.me/account#app-access) 管理或一键撤销 OAuth 授权。
- 如需接入本机数据源，请前往 [zortex.me/install](https://zortex.me/install) 安装 Zortex Desktop。
