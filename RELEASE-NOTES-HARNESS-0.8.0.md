# DeepSeek Harness Panel 0.8.0 — Obsidian Knowledge Base / Quiet Desk

Release date: 2026-12-28. Package: `dsh-obsidian-quote-panel` **0.8.0**. This is an independently versioned DeepSeek Harness panel release, not a new Obsidian plugin release.

## Highlights

- **Quiet Desk design system:** one set of surfaces, text levels, borders, controls, spacing and radii across Overview, Search, Graph, Connect and Diagnostics. All colors map to the DSH host's public light/dark semantic tokens instead of hard-coded hex values; the panel follows a live host theme change, and the graph uses a paired light/dark palette.
- **Accessible navigation:** numeric tab labels are gone. Five icon-and-text tabs expose the selected state with an underline and `aria-selected`, support Left/Right/Home/End, and can be switched from the header shortcuts. Interactive elements keep visible focus feedback.
- **Overview and retrieval:** group knowledge-base and usage metrics, show the real trailing seven days of citation activity, localize suggestion chips, and keep retrieval metadata visible on stronger hit cards. The pinned citation tray can collapse without losing its feedback, and saved sets, citation ledger, scope presets and copy actions remain available.
- **Graph:** keep controls in a predictable row, turn node labels off by default to prevent overlap, and expose a pressed state on the label toggle. Search results are a keyboard-operable list; Enter selects the first match, each match is a button, and the detail card offers a clear-selection control. The legend and node detail remain available in both themes.
- **Connect and diagnostics:** explain the read-only status, show icon actions for the four steps and provide an install command generated from the release manifest. Unlisted-vault, token and diagnostics dialogs trap focus, mark background roots `inert`, restore focus on close, and have labelled close controls. Existing token-redacted diagnostics, scope presets and named citation sets are retained.

## Compatibility and installation

The panel reuses the existing **Vault Quote 0.2.10** local service (`vault-quote`); it does not change the Obsidian plugin ID, service API, registered vaults, local settings, scope presets, saved citation sets or connection token. Codex 0.1.6 and other client integrations are unchanged. Install the panel package for the profile you actually use:

```text
dsh plugin --profile web add https://github.com/kleinklein0824/dsh-obsidian-quote/releases/download/0.2.10/dsh-obsidian-quote-panel-0.8.0.tgz
```

`web` is an example Harness profile. The `.tgz` and `SHA256SUMS-HARNESS-0.8.0.txt` are distributed as additional assets on the repository's existing **0.2.10** GitHub Release. The release tag remains tied to the Obsidian manifest version; no `0.8.0` Obsidian tag or automatic desktop-plugin update is created. Existing local installs can replace `harness-plugin/` and refresh the DSH page.

## Screenshots

The images show the actual panel **0.8.0 · quiet-desk** connected to the independently versioned service **0.2.10**. Private note names, citation counts, query terms and the private vault name in the graph legend are replaced with placeholders; graph node labels are off. The images do not display token text, note bodies or absolute paths, and PNG metadata was removed.

- [Overview](docs/images/deepseek-harness-panel.png)
- [Wikilink graph](docs/images/deepseek-harness-graph.png)
- [Connection guide](docs/images/deepseek-harness-connect.png)

## Verification

- `node --check harness-plugin/client.js`: clean.
- Client renderer regression probe: **125/125 passed**. The graph test covers label defaults and pressed state, the keyboard-operable search list, Enter selection, and clear-selection.
- `node harness-plugin/probe-graph.mjs`: verified wikilink/alias resolution, relative paths only, no note-body text in the response, and no file modifications using a synthetic temporary vault.
- `npm pack --dry-run --json`: package metadata is **0.8.0**; the package excludes probes, audit fixtures and installed dependencies.
- Live DSH verification on the installed copy: reloaded the panel, exercised all five tabs, dark and light themes, graph search/selection, tab keyboard navigation, the More disclosure, the diagnostics dialog Escape/focus return, and wide vs narrow widths (graph becomes a single column, metric groups wrap without overflow).
- The packaged tarball is uploaded to the existing `0.2.10` GitHub Release and verified by downloading the install URL before this note is announced.

For setup and screenshots, see [the panel README](harness-plugin/README.md) and [image notes](docs/images/README.md).
