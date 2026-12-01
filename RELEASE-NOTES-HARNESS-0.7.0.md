# DeepSeek Harness Panel 0.7.0 — Obsidian Knowledge Base / Citation Desk

Release date: 2026-12-01. Package: `dsh-obsidian-quote-panel` **0.7.0**. This is an independently versioned DeepSeek Harness panel release, not a new Obsidian plugin release.

## Highlights

- **Five-page workspace:** Overview, Search, Graph, Connect and Diagnostics, under the Obsidian Knowledge Base label.
- **Local wikilink graph:** Explore registered Markdown vaults as a draggable, zoomable graph; filter nodes, inspect their local metadata and open a note in Obsidian. Graph parsing is read-only, skips oversized files, caps scanned files and displayed nodes, and returns vault-relative paths rather than absolute filesystem paths.
- **Connection guide:** A four-step setup walkthrough with live service, token-state, vault and index checks, copy actions and troubleshooting.
- **Named citation sets:** Save the current citation tray by name and load, copy or remove it in the local browser.
- Retain the 0.6.0 citation desk: relevance and source summaries, snippets, cross-query citation tray, Markdown/prompt/plain-text templates, ledger, local scope presets and recent queries, plus token-redacted diagnostics.

## Compatibility and installation

The panel reuses the existing **Vault Quote 0.2.10** local service (`vault-quote`); it does not change the Obsidian plugin ID, service API, registered vaults, local settings or connection token. Codex 0.1.6 and other client integrations are unchanged. Install the panel package for the profile you actually use:

```text
dsh plugin --profile web add https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/0.2.10/dsh-obsidian-quote-panel-0.7.0.tgz
```

`web` is an example Harness profile. The `.tgz` and `SHA256SUMS-HARNESS-0.7.0.txt` are distributed as additional assets on the repository's existing **0.2.10** GitHub Release. The release tag remains tied to the Obsidian manifest version; no `0.7.0` Obsidian tag or automatic desktop-plugin update is created.

## Screenshots

The images show the actual panel **0.7.0 · citation-desk** connected to the independently versioned service **0.2.10**. Workspace, vault and note labels are placeholders. The images do not display token text, note bodies or absolute paths; PNG metadata was removed.

- [Overview](docs/images/deepseek-harness-panel.png)
- [Wikilink graph](docs/images/deepseek-harness-graph.png)
- [Connection guide](docs/images/deepseek-harness-connect.png)

## Verification

- Client renderer regression probe: **111/111 passed**.
- `node harness-plugin/probe-graph.mjs`: verified wikilink/alias resolution, relative paths only, no note-body text in the response, and no file modifications using a synthetic temporary vault.
- `npm pack --dry-run --json`: package metadata is **0.7.0**; the 10-file package includes `graph.js` and the documented runtime modules, and excludes probes, audit fixtures and installed dependencies.
- No live Harness or Obsidian session was used for these checks. The graph fixture used temporary synthetic notes only.

For setup and screenshots, see [the panel README](harness-plugin/README.md) and [image notes](docs/images/README.md).
