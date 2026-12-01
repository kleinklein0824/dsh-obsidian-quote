# Obsidian Quote · DeepSeek Harness panel

Adds a knowledge-base sidebar to DeepSeek Harness. It queries a **separately installed local Obsidian desktop service** over authenticated loopback HTTP. The panel itself does not install Obsidian, read every folder on your computer, or create a hosted knowledge base.

为 DeepSeek Harness 提供知识库侧栏：选择已登记的库或子目录，只读检索笔记片段、生成带来源的上下文、提取条款、生成项目规范摘要并查看共享引用统计。

## 0.6.0 · 引用工作台 / Quote desk

0.6.0 把面板从查询表单升级成引用工作台：检索结果带词高亮、相对分数条、来源分布、排序与展开；每张卡片可复制、生成 `[[双链]]`、用 `obsidian://` 打开，或加入跨查询保留的**引用篮**。引用篮支持 Markdown callout、提示词、纯文本三种模板并一键复制整段。新增**引用台账**（检索/引用总量、库分布、Top Notes、最近引用）、**范围预设**与**最近查询**（localStorage，只存本机浏览器）、**连接诊断**（接入地址、令牌状态、索引时间、每库异常，复制时脱敏），以及 Cmd/Ctrl+K 聚焦、Esc 关闭/清空。范围预设只能存在浏览器里，因为服务的 `/health` 不暴露引用组合。

## Prerequisite / 前提

Install and enable **Vault Quote** in Obsidian (previously named **Obsidian Quote**). Register the vaults you want to search, enable the local service, and click **写入接入配置**. Keep that Obsidian instance running. The panel reuses the existing local connection file; an already-working installation does not need a new token or a reinstallation.

The existing Obsidian community listing is **Vault Quote** (`vault-quote`). This panel update does not rename or replace that Obsidian plugin. The service version shown in the 0.6.0 acceptance screenshot is **0.2.10**; existing service settings, registered vaults, and connection credentials are reused. For listing and release checks, see [the existing community entry](https://community.obsidian.md/plugins/vault-quote) and the [submission notes](https://github.com/kleinklein0824/dsh-obsidian-quote/blob/main/docs/OBSIDIAN-SUBMISSION.md).

当前 Obsidian 社区条目仍为 **Vault Quote**（插件 ID：`vault-quote`）。本次只更新 DeepSeek Harness 面板，不重命名或替换 Obsidian 插件。0.6.0 验收截图中的服务版本为 **0.2.10**；继续复用已有服务设置、登记知识库和接入凭据。

## Install / 安装

Use the prebuilt package in your Harness plugin manager, or run the host's CLI for your actual profile:

```text
dsh plugin --profile web add https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/0.2.10/dsh-obsidian-quote-panel-0.6.0.tgz
```

`web` is an example profile; use the profile you actually run. The tarball contains this package at its root, including `package.json`, `index.js`, `client.js`, `cordis.patch.yml`, locales and the icon. It requires the Harness services declared in `dsh.client.inject`.

The **0.6.0 panel package** is distributed as an additional asset on the repository's existing `0.2.10` release. Its package version is independent of the Obsidian service version: the Obsidian plugin remains **Vault Quote 0.2.10** with the existing `vault-quote` ID. No second Obsidian listing or service migration is required for this panel-only update.

已通过本地目录安装的用户，可用当前 `harness-plugin/` 更新既有面板，然后刷新 Harness 页面。无需更换 Obsidian 插件 ID、服务配置或令牌；Codex 与其他客户端也不因本次面板更新而改变。

## Use / 使用

Click **知识库** in the left rail, or open the right-sidebar knowledge tab. Choose a registered source, then use search, context, rules, brief or the citation ledger. Search results support highlighting, sorting, source breakdowns, and expansion. Add snippets to the quote tray and copy them as Markdown, a prompt, or plain text; open notes as wikilinks or `obsidian://` links. Scope presets and recent queries stay in the local browser. Vault registration and include/exclude settings are managed in Obsidian. Search is local keyword retrieval; sending selected text to a model follows your AI client's settings.

![Actual installed DeepSeek Harness knowledge-base sidebar; private names are covered](https://raw.githubusercontent.com/kleinklein0824/dsh-obsidian-quote/main/docs/images/deepseek-harness-panel.png)

The screenshot shows the installed panel **0.6.0 · quote-desk** and the author's existing service **0.2.10**. Private workspace, vault and note names are replaced with placeholders. Component version numbers are independent. This is the actual DeepSeek panel; Codex uses a separate adapter and interface.

完整[安装与使用指南](https://github.com/kleinklein0824/dsh-obsidian-quote/blob/main/docs/HARNESS-USAGE.md)、[Codex 与 DeepSeek 的实际面板](https://github.com/kleinklein0824/dsh-obsidian-quote#不同-harness-安装后的实际面板)、[1080p 演示视频](https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/v0.2.7/Obsidian-Quote-promo-1080p.mp4)。视频为项目介绍，部分画面为演示设计，实际功能与入口以文档和真实截图为准。

MIT · Klein
