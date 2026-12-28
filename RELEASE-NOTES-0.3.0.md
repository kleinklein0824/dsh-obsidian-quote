# Vault Quote 0.3.0

Release date: 2026-12-28. Obsidian plugin id: `vault-quote`; minimum Obsidian version: 1.5.0. The matching Harness panel package is versioned independently as **0.8.0 (Quiet Desk)**; Codex integration remains **0.1.6**.

This is a version-alignment release. The Obsidian plugin's runtime code, shared HTTP API, vault indexing, retrieval, scope presets and settings are unchanged from 0.2.10. The new release gives the Vault Quote plugin its own version number on GitHub and ships the current desktop build alongside the compatible Harness panel package.

## Changes

- Advance the root `manifest.json`, installable `plugin/manifest.json`, development package metadata and `versions.json` mapping to **0.3.0**.
- Publish a new GitHub Release using the exact tag **`0.3.0`** (no `v`). The release contains the Obsidian plugin install files, a versioned manual-install ZIP and checksums.
- Include the immutable Harness panel **0.8.0** `.tgz` and `SHA256SUMS-HARNESS-0.8.0.txt` as additional assets. These files keep their original content and checksums; they are not rebuilt or renumbered.
- Update installation documentation and release links to the new release while retaining historical 0.2.10 and v0.2.7 releases.

## Installation and compatibility

Obsidian automatic installation uses **`0.3.0`**, matching `manifest.json`. The release assets are:

- `main.js`
- `manifest.json`
- `styles.css`
- `vault-quote-v0.3.0.zip` (the three install files under `vault-quote/`)
- `SHA256SUMS-0.3.0.txt`
- `dsh-obsidian-quote-panel-0.8.0.tgz` (unchanged Harness package)
- `SHA256SUMS-HARNESS-0.8.0.txt` (unchanged checksum file)

Updating from 0.2.10 requires no data migration: existing notes, registered vaults and local folders, scope presets, citation sets, saved rules and connection credentials remain compatible. Keep the existing `data.json` when updating manually. Codex remains 0.1.6, and the Harness panel's existing connection configuration does not need to be rewritten.

The GitHub release is separate from Obsidian's official Community directory. The community listing last verified on 2026-12-01 showed version 0.2.10; this release does not claim that the official directory has already synced or approved 0.3.0. The plugin author can use **Plugins → Your entries → Vault Quote → … → Check for new releases** in the Obsidian developer dashboard to confirm that 0.3.0 has been recognized.

## Verification

- Production build passed.
- Core regression suite: **136/136**.
- Release checks: **9/9**.
- Harness client probe: **125/125**.
- `main.js` and `styles.css` are byte-identical to the published 0.2.10 assets; only the release metadata changed. The attached Harness 0.8.0 tarball and checksum file are byte-identical to the copies originally published on the 0.2.10 release.
- Asset checksums, GitHub release assets and the 0.3.0 install URLs are verified after publication.

Synthetic vaults and API stubs are used for the automated tests; no user notes, private vault names, tokens or connection credentials are included in the release assets.
