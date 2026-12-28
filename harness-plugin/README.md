# Obsidian Quote · DeepSeek Harness panel

Adds a knowledge-base sidebar to DeepSeek Harness. It connects to the separately installed Obsidian desktop service over authenticated loopback HTTP; it does not install Obsidian or copy notes to a hosted knowledge base.

为 DeepSeek Harness 提供本机只读知识库面板：选择已登记的库或子目录，检索片段、生成带来源的上下文、提取条款、生成项目规范摘要，并管理引用。

## 0.8.0 · Obsidian 知识库 / Quiet Desk

0.8.0 为五个页面（**概览、检索、图谱、接入、诊断**）换上 Quiet Desk 界面：颜色映射到 DSH 宿主公开的明暗语义令牌并即时跟随主题切换；顶部导航移除数字编号，使用图标、文字、下划线与 `aria-selected` 表达当前页，支持方向键、Home、End 与标题栏快捷切换。概览合并库内容和使用记录、按真实近 7 天显示引用活动并使用本地化建议词；检索强化命中卡片、来源/相关度元数据与可折叠的底部引用篮；图谱使用成对的明暗调色板，默认不绘制易重叠的节点标签，提供键盘可访问的匹配列表和清除选择按钮；接入页补充只读说明、带版本号的安装命令与图标操作；诊断和未登记提示弹窗把背景设为 `inert`、将焦点限制在弹窗内，并支持 Escape 与明确的关闭标签。复制诊断信息时仍会遮蔽令牌。图谱只读读取已登记本地知识库的 Markdown 以提取标题、标签和 `[[双链]]`，不修改文件，也不把正文发往远端服务。

## Prerequisite / 前提

Install and enable **Vault Quote** in Obsidian, register the vaults you want to search, enable its local service, and write the local connection configuration. Keep that Obsidian instance running. This panel reuses the existing service, vault registrations and connection credentials.

The Obsidian plugin is now **Vault Quote 0.3.0** (`vault-quote`) and shares the same service runtime as 0.2.10. This panel is independently versioned as **0.8.0**; installing it does not rename or replace the Obsidian plugin or change the shared service API.

## Install / 安装

Use the prebuilt package in your Harness plugin manager, or run the host CLI for the profile you actually use:

```text
dsh plugin --profile web add https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/0.3.0/dsh-obsidian-quote-panel-0.8.0.tgz
```

`web` is an example profile. The tarball includes the package manifest, Host and Client modules, graph module, patch, locales and icon. It requires the Harness services declared in `dsh.client.inject`.

Users who installed the panel from a local directory can update the existing `harness-plugin/` package and refresh the Harness page. Do not change the Obsidian plugin ID, service settings or token for this panel-only update.

## 本地回归检查

```text
node probe-client.mjs
node probe-graph.mjs
```

以上两项使用模拟客户端和临时合成知识库；不需要连接实际 Obsidian 或 Harness 会话。0.8.0 的 Client 探针为 **125/125**，图谱探针通过；额外在真实 DSH 中核对了明暗主题切换、窄屏换行、键盘导航和弹窗焦点。发布说明见 [Harness 0.8.0](../RELEASE-NOTES-HARNESS-0.8.0.md)。

## Screenshots / 截图

![DeepSeek Harness 0.8.0 Quiet Desk overview: quick query, unified metrics, seven-day activity and recent queries](../docs/images/deepseek-harness-panel.png)

![DeepSeek Harness 0.8.0 Quiet Desk graph: read-only wikilink constellation with labels off by default](../docs/images/deepseek-harness-graph.png)

![DeepSeek Harness 0.8.0 Quiet Desk connect guide: read-only notice, live checks and setup steps](../docs/images/deepseek-harness-connect.png)

The screenshots show the actual panel **0.8.0 · quiet-desk** connected to the service **0.2.10** at capture time. Vault Quote **0.3.0** keeps the same service runtime code; private note names, citation counts and query terms have been replaced with placeholders. Graph node labels are off and the private vault name in the legend is replaced with a sample vault. The screenshots do not show token text, note bodies or absolute paths; PNG metadata was removed. Codex has a separate adapter and interface.

完整[安装与使用指南](../docs/HARNESS-USAGE.md)、[Codex 与 DeepSeek 的实际面板](../README.md#不同-harness-安装后的实际面板)与 [1080p 演示视频](https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/v0.2.7/Obsidian-Quote-promo-1080p.mp4)。视频为项目介绍，部分画面属于演示设计；实际功能与入口以文档和本页真实截图为准。

MIT · Klein
