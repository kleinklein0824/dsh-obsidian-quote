# Changelog

## 0.3.0 — 2026-12-28 (version alignment and new GitHub Release)

- Advance the Vault Quote Obsidian plugin to **0.3.0** across the root and installable manifests, development package metadata and `versions.json`. This release keeps the 0.2.10 runtime code and API unchanged; existing vaults, settings, note indexes, saved scope presets, citation sets and connection credentials remain compatible.
- Publish a new GitHub Release tagged **`0.3.0`** with `main.js`, `manifest.json`, `styles.css`, `vault-quote-v0.3.0.zip` and `SHA256SUMS-0.3.0.txt`. The immutable Harness panel **0.8.0** tarball and its checksum file are also attached to this release; the Harness package keeps its own version and is unchanged from the already published copy.
- Update installation and upgrade documentation to point to the 0.3.0 release and clarify that the official Obsidian Community listing last verified on 2026-12-01 still showed 0.2.10 until the author requests a new review. Previous 0.2.10 and v0.2.7 releases remain available.
- Verification: production build passed; core regression suite **136/136**; release checks **9/9**; Harness client probe **125/125**. See [Vault Quote 0.3.0 release notes](RELEASE-NOTES-0.3.0.md).

## DeepSeek Harness panel 0.8.0 — 2026-12-28 (Quiet Desk)

- Redesign all five panel pages around one Quiet Desk design system: map surfaces, text, borders and controls to the DSH host's public light/dark semantic tokens, and use the same spacing, radii, typography and interaction feedback throughout. The graph receives matching light and dark palettes.
- Replace numeric tab labels with icon-and-text navigation, selected underline and `aria-selected`; support arrow keys, Home, End and header shortcuts. Group the overview metrics, show the real trailing seven days of activity, localize suggestion chips and keep the citation tray collapsed but visible with its feedback.
- Make the graph keyboard-operable with a search match list, Enter selection and a clear-selection control. Keep node labels off by default so they do not overlap, and expose pressed state on the label toggle. Focus-trap unlisted-vault, token and diagnostics dialogs, mark the background inert, restore focus on close and give every close button a localized name.
- Keep the Harness package independently versioned. Obsidian remains Vault Quote 0.2.10 (`vault-quote`), Codex remains 0.1.6, and the shared service API, vault data, settings, scope presets, citation sets and connection credentials are unchanged.
- Update README screenshots and release documentation for 0.8.0. Verification: `node --check` clean, client probe **125/125**, isolated graph fixture passed, `npm pack --dry-run` reports 0.8.0, and the installed panel was exercised in real DSH in light/dark themes and wide/narrow layouts. See [Harness 0.8.0 release notes](RELEASE-NOTES-HARNESS-0.8.0.md).

## DeepSeek Harness panel 0.7.0 — 2026-12-01 (Citation Desk)

- Add the Overview, Graph and Connect pages to the existing retrieval, citation and diagnostics workflows; allow named citation sets in the local browser.
- Build a bounded, read-only wikilink graph from registered local vaults. Return vault-relative paths and graph metadata only; do not write to notes or transmit note bodies to a remote service.
- Update the README with three reviewed 0.7.0 screenshots, version-aware captions and corrected installation instructions.
- Keep the Harness package independently versioned. Obsidian remains Vault Quote 0.2.10 (`vault-quote`), Codex remains 0.1.6, and the shared service API and connection settings are unchanged.
- Client renderer probe: 111/111. Isolated graph fixture and package dry-run verified; see [Harness 0.7.0 release notes](RELEASE-NOTES-HARNESS-0.7.0.md).

## DeepSeek Harness panel 0.6.0 — 2026-12-01 (Quote desk)

- Upgrade the DeepSeek panel from a query form to a quote desk: highlight and sort search hits, show source breakdowns, expand excerpts, copy text, create wikilinks, open notes, and collect citations across queries.
- Add Markdown, prompt and plain-text citation templates; local-browser scope presets and recent queries; shared citation-ledger views; and token-redacted connection diagnostics.
- Keep the component independently versioned: Obsidian remains Vault Quote 0.2.10 (`vault-quote`), Codex remains 0.1.6, and the service API, existing settings and connection credentials are unchanged.
- Package only the installable Harness adapter and its locales/icon; omit synthetic vault fixtures and generated workspace files. Attach the `.tgz` and SHA-256 manifest to the existing `0.2.10` GitHub Release.
- Client probe: 106/106. See [Harness 0.6.0 release notes](RELEASE-NOTES-HARNESS-0.6.0.md).

## 0.2.10 — 2026-11-10 (add paths from the Codex panel)

- Add an authenticated Codex panel action for registering a local folder through the running Obsidian service. Validate absolute paths, reject duplicates, persist settings and start indexing.
- Show indexing state in the panel, disable search while the new index is building, and refresh the source list when indexing completes.
- Let newly registered paths join existing paths in the per-query multi-select scope; keep empty or stale scopes from widening retrieval.
- Advance the Obsidian plugin to 0.2.10 and Codex integration to 0.1.6. Service settings and include/exclude scope remain managed in Obsidian; DeepSeek, Claude and CLI/MCP stay unchanged.

## 0.2.9 — 2026-11-10 (multi-path local retrieval)

- Allow registering local knowledge-base directories outside the currently open Obsidian vault.
- Let the Codex knowledge panel search all enabled directories or any selected combination of paths in one query.
- Stop queries when a selection is empty or includes a disabled/missing path; never broaden retrieval to another source after a stale selection.
- Advance the Obsidian plugin to 0.2.9 and Codex integration to 0.1.5. DeepSeek, Claude, CLI/MCP and the shared service API remain unchanged.

## 0.2.8 — 2026-11-06 (community scorecard fixes)

- Remove the forbidden product name from the manifest description and keep root/installable metadata aligned.
- Stop detaching workspace leaves during unload, preserving the user's dock placement while still stopping services, timers, watchers and subscriptions.
- Exclude the current vault's actual `Vault.configDir` from indexing and watcher events using platform path comparison, including Windows casing; preserve ordinary same-named folders in separately registered vaults.
- Replace thirteen `:has()` occurrences with explicit wide-setting classes, preserving free-text and compact numeric layouts.
- Remove routine console logging and use explicit Node service timers compatible with headless HTTP consumers.
- Add an English overview, a matching README title and CONTRIBUTING.md. Explain filesystem/clipboard capabilities, legacy settings-search compatibility and missing artifact attestations without claiming all warnings are removed.
- Add regression checks for the description, unload position/cleanup, rendered row classes and actual multi-vault config-directory exclusion. Keep all nine Chinese FAQs, real screenshots and the original v0.2.7 video URLs.
- Keep DeepSeek 0.5.1, Codex 0.1.4, Claude 0.1.2, CLI/MCP 0.2.3, the HTTP API and the minimum Obsidian version 1.5.0. Do not overwrite live installations or personal configuration.

## 0.2.7 — 2026-11-06 (Obsidian submission compatibility)

- Rename the Obsidian manifest id to `vault-quote` and its display name to `Vault Quote`, satisfying the community's forbidden-name rules. Keep the repository and AI-client brand Obsidian Quote.
- Read the loaded manifest id when opening the plugin settings tab; cover the new and legacy installed identities with rendered-button tests.
- Align the root/installable manifests, npm package and versions map at `0.2.7`; publish the exact `0.2.7` tag for Obsidian and keep supplementary integration/media assets under `v0.2.7`.
- Add five release/settings regression checks. Re-run production build, 134 existing checks, 25 Host probes and 90 Client probes; do not claim a new full real-desktop acceptance run.
- Keep DeepSeek 0.5.1, Codex 0.1.4, Claude 0.1.2 and CLI/MCP 0.2.3 runtime files unchanged. Do not modify installed packages, shared connection files, tokens or existing vault data.
- Add the author's original 1080p promo video as a supplementary Release asset and a poster/watch link in the README. Preserve the actual Codex and DeepSeek screenshots; distinguish the promo's illustrative frames from those real screenshots.
- Document optional migration of `data.json` from the legacy Obsidian plugin id, continued use of existing installations, and per-vault marketplace installation.
- Add a Harness subpackage README and screenshot declaration, and provide a prebuilt npm-format tarball for the existing awesome-dsh submission #12409.

## 0.2.6 — 2026-11-05 (prerelease; documentation and screenshots only)

- Add user-provided screenshots of the Codex plugin settings, native knowledge panel and existing DeepSeek sidebar. Redact private workspace, vault and note names in the published copy.
- Match the actual Codex settings button label, “Obsidian 知识库”, and record observed desktop entry/connection acceptance without claiming screenshot evidence of query results.
- Explain sharing one Obsidian service across harnesses, distinct service port collisions, shared connection-file overwrites, cached client connections and shared citation statistics.
- Record six isolated concurrent-use checks: four stdio clients, 48 HTTP and 32 MCP searches, scoped results, occupied-port fallback and unchanged synthetic notes.
- Remove optional personal email fields from four marketplace/plugin manifests; keep the explicitly published contact in the root README. Launch settings and component versions are unchanged.
- Keep every runtime code file and component version identical to v0.2.5. Reuse existing Obsidian, Harness and CLI/MCP installation assets; no user configuration or installed DeepSeek package is rewritten.

## 0.2.5 — 2026-11-05 (prerelease; Codex integration 0.1.4)

- Add a dedicated app-only Codex MCP server with structured settings and a native settings action that opens an MCP Apps knowledge-base panel. Declare optional global and thread entrypoints.
- Query the existing authenticated loopback service directly through the host bridge; display results inside the panel without sending model messages. Preserve the earlier conversation panel and all six original MCP tools.
- Use stable vault ids, distinguish duplicate names, and reject expired or disabled sources without broadening retrieval. Keep credentials and absolute vault directories out of UI metadata.
- Complete the settings output schema and allow valid sequential slow service responses to finish within the UI deadline.
- Keep Obsidian, DeepSeek Harness, Claude and original CLI/MCP runtime files unchanged. Add seven protocol checks, seven isolated browser click checks and actual Codex settings-capability discovery. Desktop visual acceptance remains pending.
- Document separate installation, panel entrypoints and text retrieval for Codex desktop/CLI, DeepSeek Harness, Claude Code and other local MCP clients.

## 0.2.4 — 2026-11-05 (prerelease; Codex integration 0.1.3)

- Add a Codex setup branch for a conversation panel with real metadata, source selection and follow-up requests to the existing MCP tools; results appear in subsequent assistant replies.
- Add a credential-free allowlist renderer and a template with injection-safe text rendering, scope preservation, host-state restoration and copyable requests when the host bridge is unavailable.
- Keep every file under `plugin/`, `harness-plugin/` and `harness-skill/` unchanged from v0.2.3. Preserve existing DeepSeek installations and connection settings; Claude metadata remains 0.1.2.
- Distinguish conversation UI from unverified native desktop modals/sidebars and move the original-archive security migration to a historical guide.

## 0.2.3 — 2026-11-05 (prerelease; client integration 0.1.2)

- Fix actual Codex MCP startup: use canonical root plugin.json and typed mcp.json so the runtime expands the plugin root. The legacy custom config passed its placeholder literally and Node exited during initialization.
- Add a registered onboarding Skill and a local connection/panel helper. Knowledge-base registration remains in the Obsidian settings UI; Codex does not inherit the DeepSeek-only sidebar.
- Add an actual Codex installation/startup/discovery regression with no manual path substitution and six setup-state checks. Correct earlier installer/direct-process verification claims.
- Keep the six read-only tools and existing Obsidian/Harness functionality; advance Obsidian/MCP version declarations to 0.2.3.

## 0.2.2 — 2026-11-05 (prerelease; client integration 0.1.1)

- Add Codex and Claude Code marketplace catalogs and plugin manifests so each client can discover and install the integration from this repository.
- Reuse the existing MCP server with each client's plugin-root variable; keep local credentials outside the package.
- Add a shared knowledge-retrieval skill and document installation, stdio requirements, the separate Obsidian service, and the DeepSeek-only panel.
- Correct legacy skill examples to use the current 16-hex-digit rule IDs; add an installed-component code and version checklist to UPDATING.md.
- Publish the complete main tree, both marketplace formats, current migration guide and all component packages in one release. Marketplace installation supports main or v0.2.2.
- Advance Obsidian/CLI-MCP declaration metadata to 0.2.2 and native client package metadata to 0.1.1; the Obsidian binary and Harness 0.5.1 runtime are unchanged from the security release. MCP changes only its declared version.
- Preserve the historical v0.2.1 tag/assets. The release remains a prerelease pending real-host acceptance.

## 0.2.1 — 2026-11-05

- Remove an accidentally embedded credential and machine-specific test paths from release source.
- Generate tokens with cryptographic randomness; reject missing tokens and non-loopback listening hosts.
- Revoke browser sessions on restart/token change, enforce same-origin cookie access, require explicit credentials for reindexing, and close a listener unloaded during startup.
- Tighten requested POSIX config/backup access modes; document Windows ACL limitations.
- Check actual peers and loopback Host in the Harness proxy; prevent credentials appearing in malformed-header errors.
- Filter rule occurrences by source before merging so copied rules remain in selected vaults/folders.
- Deduplicate by full text, preserve code punctuation/case/spaces, and use 16-hex-digit SHA256-derived public IDs. **Old six-digit IDs change; refresh saved citations.**
- Reject ambiguous vault names in profiles and preserve MCP source warnings.
- Upgrade esbuild to 0.28.2 and regenerate the lockfile.
- Add security regressions, an isolated Host probe runner and real-browser checks; correct unsupported documentation claims.

The optional Harness panel is independently versioned as 0.5.1, including its visible build badge, so installed users can identify the corrected adapter. Update the Obsidian plugin, Harness adapter and any copied CLI/MCP scripts together. See UPDATING.md. These checks do not certify a real Obsidian/Harness compatibility matrix.
