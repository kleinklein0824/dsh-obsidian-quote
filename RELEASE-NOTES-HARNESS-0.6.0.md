# DeepSeek Harness Panel 0.6.0 — Quote Desk

Release date: 2026-12-01. Package: `dsh-obsidian-quote-panel` **0.6.0**. This is an independently versioned DeepSeek Harness adapter; it does not change the Obsidian service release.

## Highlights

- Search becomes a quote desk: matching-word highlights, relevance sorting, source breakdowns, expandable excerpts, and per-hit copy, wikilink, and open actions.
- Collect excerpts in a quote tray that persists across queries. Copy the collected references as Markdown, a prompt, or plain text.
- Add a citation ledger with total query/citation counts, vault distribution, top notes, and recent references.
- Add scope presets and recent queries in the local browser, plus connection diagnostics with token-redacted copying.
- Keep keyboard support: Cmd/Ctrl+K focuses search; Escape closes or clears the current interaction.

## Install and compatibility

Install the `dsh-obsidian-quote-panel-0.6.0.tgz` asset from the repository's existing [`0.2.10` GitHub Release](https://github.com/kleinklein0824/dsh-obsidian-quote/releases/tag/0.2.10), or install the `harness-plugin/` directory locally. Use the profile name for your actual Harness environment.

The acceptance screenshot shows the panel with **Vault Quote 0.2.10**. The Obsidian plugin remains `vault-quote`; its version, manifest, service API, stored settings and local connection credentials are unchanged. Codex 0.1.6 and the other client integrations are unchanged. Existing Harness users update only this panel package and reload the Harness page.

## Verification

- New client regression probe: **106/106** in an isolated Node renderer; this checks rendered UI and interactions but is not a live DeepSeek account/session test.
- The packaged archive contains only the declared runtime files (`package.json`, `index.js`, `client.js`, `cordis.patch.yml`, locale JSON and icon); it excludes probes, audit fixtures, local vault samples and generated workspace notes.
- The accompanying screenshot is a separate PNG with no embedded metadata; workspace, vault and note labels are placeholders.
- The existing Obsidian plugin binary and its release tag are not rebuilt or relabeled by this panel-only release.

For details, see [the Harness panel README](harness-plugin/README.md) and [the multi-client usage guide](docs/HARNESS-USAGE.md).
