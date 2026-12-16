# DeepSeek Harness 的 Zortex 插件（`dsh-zortex`）

[English](README.md) | 中文

**[Zortex](https://zortex.me)** 官方开源（MIT）的 [DeepSeek Harness (dsh)](https://github.com/deepseek-ai/deepseek-harness) 插件。

在 DSH 中跨已授权应用（邮件、日历、消息、文件、GitHub、Linear 等）检索你的个人 Zortex Vault，查看连接器状态并执行带操作回执的跨应用操作——内置原生 OAuth 2.1 PKCE 授权卡片、本机 Zortex Desktop 自动检测以及全部 11 项官方 Zortex 技能。

## 安装方式

### 方式一：DSH Desktop / `dsh web` 应用内安装（推荐）

> 如果使用 DSH Desktop，请直接在应用内通过 **插件 → 添加插件** 安装；命令行 `dsh plugin --profile web add` 只会安装到 `profiles/web`，不会出现在 Desktop 中。

1. 打开 **插件 → 添加插件**。
2. 粘贴预构建发行包地址（无需 pnpm 构建授权）：
   ```text
   https://github.com/ZortexHQ/dsh-zortex/releases/download/v0.1.0/dsh-zortex-0.1.0.tgz
   ```
   *（也可直接粘贴 `github:ZortexHQ/dsh-zortex`。）*
3. 点击 **安装** 并 **立即启用**。
4. 打开 **Zortex** 插件页，点击 **连接 Zortex** 完成 OAuth 授权（如本机已安装 Zortex Desktop，则默认自动直连本地）。

### 方式二：DSH 官方「发现」页订阅（Format-1 索引）

1. 在 **插件 → 实验性插件** 中开启 **自定义插件市场**。
2. 切到 **发现 → 添加索引源**，粘贴以下任意地址：
   - `https://zortex.me/dsh/index.json`
   - `git+https://github.com/ZortexHQ/dsh-zortex.git`
3. 找到 **Zortex** 一键安装。

### 方式三：`dsh` 命令行安装

```sh
dsh plugin --profile web add https://github.com/ZortexHQ/dsh-zortex/releases/download/v0.1.0/dsh-zortex-0.1.0.tgz
```

如使用自定义 profile，请将 `web` 替换为对应名称，安装后重启 DSH。

## 连接模式与配置

- `mode: auto`（默认）：本机检测到完整原生 Zortex Desktop 安装（`~/.zortex/application` 或 `%LOCALAPPDATA%\Zortex\application`）时通过本地 stdio 连接；否则通过 OAuth 2.1 PKCE 连接 `https://mcp.zortex.me/mcp`，并在插件页显示 **连接 Zortex** 按钮。
- `mode: remote`：强制使用 `https://mcp.zortex.me/mcp` + OAuth 2.1。
- `mode: local`：强制使用本机 Zortex Desktop stdio（未安装时记录提示日志，不导致 DSH 崩溃）。

## 安全与隐私

- **零运行时依赖**、**零 `child_process` 导入**、**零 `postinstall` 脚本**、**无混淆代码**、**零客户端遥测**。
- 绝不静默下载或安装外部二进制文件；所有授权和一键撤销均在浏览器 [`https://zortex.me/account#app-access`](https://zortex.me/account#app-access) 完成。详见 [PRIVACY.md](PRIVACY.md)。

## 开源协议

[MIT](LICENSE) — ZortexHQ
