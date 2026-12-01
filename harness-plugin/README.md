# Obsidian Quote · DeepSeek Harness panel

Adds a knowledge-base sidebar to DeepSeek Harness. It connects to the separately installed Obsidian desktop service over authenticated loopback HTTP; it does not install Obsidian or copy notes to a hosted knowledge base.

为 DeepSeek Harness 提供本机只读知识库面板：选择已登记的库或子目录，检索片段、生成带来源的上下文、提取条款、生成项目规范摘要，并管理引用。

## 0.7.0 · Obsidian 知识库 / Citation Desk

面板扩展为五个页面：**概览、检索、图谱、接入、诊断**。概览集中显示服务与引用活动；检索保留词高亮、相关度、来源分布、片段展开、复制/双链/打开、跨查询引用篮和命名引用集；接入页提供安装与连接四步向导、状态检查和排障；诊断信息复制时会遮蔽令牌。图谱只读读取已登记本地知识库的 Markdown 以提取标题、标签和 `[[双链]]`，支持拖拽、缩放和打开笔记，不修改文件，也不把正文发往远端服务。

## Prerequisite / 前提

Install and enable **Vault Quote** in Obsidian, register the vaults you want to search, enable its local service, and write the local connection configuration. Keep that Obsidian instance running. This panel reuses the existing service, vault registrations and connection credentials.

The Obsidian community plugin remains **Vault Quote 0.2.10** (`vault-quote`). This is an independently versioned Harness panel release; it does not rename or replace the Obsidian plugin, change the shared service API, or require a second Obsidian listing.

## Install / 安装

Use the prebuilt package in your Harness plugin manager, or run the host CLI for the profile you actually use:

```text
dsh plugin --profile web add https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/0.2.10/dsh-obsidian-quote-panel-0.7.0.tgz
```

`web` is an example profile. The tarball includes the package manifest, Host and Client modules, graph module, patch, locales and icon. It requires the Harness services declared in `dsh.client.inject`.

Users who installed the panel from a local directory can update the existing `harness-plugin/` package and refresh the Harness page. Do not change the Obsidian plugin ID, service settings or token for this panel-only update.

## 本地回归检查

```text
node probe-client.mjs
node probe-graph.mjs
```

以上两项使用模拟客户端和临时合成知识库；不需要连接实际 Obsidian 或 Harness 会话。发布说明见 [Harness 0.7.0](../RELEASE-NOTES-HARNESS-0.7.0.md)。

## Screenshots / 截图

![DeepSeek Harness 0.7.0 overview: local citation desk and recent activity](../docs/images/deepseek-harness-panel.png)

![DeepSeek Harness 0.7.0 graph: read-only wikilink constellation](../docs/images/deepseek-harness-graph.png)

![DeepSeek Harness 0.7.0 connect guide: four setup steps and live checks](../docs/images/deepseek-harness-connect.png)

The screenshots show the panel **0.7.0 · citation-desk** connected to the existing service **0.2.10**. Workspace, vault and note labels are placeholders. The screenshots do not show token text, note bodies or absolute paths; PNG metadata was removed. Codex has a separate adapter and interface.

完整[安装与使用指南](../docs/HARNESS-USAGE.md)、[Codex 与 DeepSeek 的实际面板](../README.md#不同-harness-安装后的实际面板)与 [1080p 演示视频](https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/v0.2.7/Obsidian-Quote-promo-1080p.mp4)。视频为项目介绍，部分画面属于演示设计；实际功能与入口以文档和本页真实截图为准。

MIT · Klein
