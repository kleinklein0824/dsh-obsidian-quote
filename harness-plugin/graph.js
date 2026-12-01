/**
 * Read-only knowledge-graph builder.
 *
 * The Obsidian plugin already knows where the vaults are and serves that list on
 * `/vaults`. This module turns those folders into a note graph — nodes are
 * Markdown files, edges are `[[wikilinks]]` — without touching the Obsidian
 * plugin, without writing a byte, and without sending note bodies anywhere.
 *
 * Why the Host reads the files instead of the Obsidian plugin exposing `/graph`:
 * the service is intentionally small and read-only; adding a route would require
 * rebuilding and redeploying the Obsidian plugin for every graph tweak. The Host
 * runs on the same machine and already received the vault roots from the user's
 * own Obsidian registration. It only reads metadata: title, path, tags, links,
 * mtime. Excerpts never enter this module.
 *
 * Invariants:
 *  - Never throws: every failure becomes `{ ok: false, reason }`.
 *  - Never writes: `readFile` / `readdir` / `stat` only.
 *  - Never returns an absolute path: nodes carry vault-relative paths.
 */

import { readFile, readdir, stat } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'

/** Hard ceilings so one huge vault cannot freeze the panel. */
const MAX_FILES = 2500
const MAX_NODES = 1600
const MAX_EDGES = 9000
const MAX_GHOSTS = 240
const MAX_BYTES = 2 * 1024 * 1024
const CACHE_TTL_MS = 20000

const SKIP_DIRS = new Set([
  '.git',
  '.obsidian',
  '.trash',
  '.stfolder',
  '.stversions',
  'node_modules',
  '__pycache__',
  '.venv',
  'venv',
  '.idea',
  '.vscode',
  '.next',
  '.nuxt',
  '.cache',
  '.tox',
  '.mypy_cache',
  '.pytest_cache',
])

let cache = { key: '', at: 0, data: null }

function normalizePath(value) {
  return String(value || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
}

function withoutExtension(value) {
  return value.replace(/\.md$/i, '')
}

function stripCodeBlocks(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
}

function parseList(value) {
  let text = String(value || '').trim()
  if (text === '') return []
  text = text.replace(/^\[/, '').replace(/\]$/, '')
  return text
    .split(',')
    .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
    .filter((item) => item !== '')
}

function parseFrontmatter(text) {
  const result = { body: String(text || ''), title: '', tags: [], aliases: [] }
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(result.body)
  if (!match) return result
  result.body = result.body.slice(match[0].length)
  const lines = match[1].split(/\r?\n/)
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const field = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line)
    if (!field) continue
    const key = field[1].toLowerCase()
    let value = field[2].trim()
    if (value === '') {
      const items = []
      let next = index + 1
      while (next < lines.length && /^\s*-\s+/.test(lines[next])) {
        items.push(lines[next].replace(/^\s*-\s+/, '').trim())
        next += 1
      }
      index = next - 1
      value = items.join(', ')
    }
    if (key === 'title') result.title = value.replace(/^['"]|['"]$/g, '')
    else if (key === 'tags') result.tags = result.tags.concat(parseList(value))
    else if (key === 'aliases' || key === 'alias') result.aliases = result.aliases.concat(parseList(value))
  }
  return result
}

function extractInlineTags(text) {
  const clean = stripCodeBlocks(text)
  const tags = []
  const seen = new Set()
  const pattern = /(^|[\s(])#([\p{L}\p{N}_/-]{1,64})/gu
  let match
  while ((match = pattern.exec(clean)) !== null) {
    const tag = match[2].replace(/[.,;:!?)+]+$/, '')
    if (tag === '' || /^\d+$/.test(tag)) continue
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
  }
  return tags
}

function extractWikiLinks(text) {
  const clean = stripCodeBlocks(text)
  const links = []
  const pattern = /!?\[\[([^\]\n]{1,400})\]\]/g
  let match
  while ((match = pattern.exec(clean)) !== null) {
    let target = match[1]
    const pipe = target.indexOf('|')
    if (pipe !== -1) target = target.slice(0, pipe)
    const hash = target.indexOf('#')
    if (hash !== -1) target = target.slice(0, hash)
    target = target.replace(/\^.*$/, '').trim()
    if (target === '') continue
    if (/\.(png|jpe?g|gif|webp|svg|pdf|mp3|mp4|wav|mov|m4a|canvas)$/i.test(target)) continue
    links.push(target)
  }
  return links
}

async function collectFiles(root, limit) {
  const files = []
  const visit = async (relativePath) => {
    if (files.length >= limit) return
    let entries
    try {
      entries = await readdir(relativePath === '' ? root : join(root, relativePath), { withFileTypes: true })
    } catch {
      return
    }
    entries.sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      if (files.length >= limit) return
      if (entry.isSymbolicLink()) continue
      if (entry.name.startsWith('.')) continue
      const child = relativePath === '' ? entry.name : `${relativePath}/${entry.name}`
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name.toLowerCase())) continue
        await visit(child)
      } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
        files.push(child)
      }
    }
  }
  await visit('')
  return files
}

function resolveLink(raw, source, byPath, byBase, byAlias) {
  let target = String(raw || '').trim().replace(/\\/g, '/')
  if (target === '') return null
  target = withoutExtension(target)
  const candidates = []
  if (target.startsWith('/')) candidates.push(target.replace(/^\/+/, ''))
  else {
    if (source.folder !== '') candidates.push(`${source.folder}/${target}`)
    candidates.push(target)
  }
  for (const candidate of candidates) {
    const hit = byPath.get(candidate.toLowerCase())
    if (hit) return hit
  }
  const base = basename(target).toLowerCase()
  const list = byBase.get(base)
  if (list && list.length > 0) {
    if (list.length === 1) return list[0]
    const sameFolder = list.find((node) => node.folder === source.folder)
    return sameFolder || list[0]
  }
  return byAlias.get(target.toLowerCase()) || null
}

async function readVault(vault, maxFiles, includeUnresolved) {
  const files = await collectFiles(vault.path, maxFiles)
  const nodes = []
  for (const relativePath of files) {
    try {
      const absolute = join(vault.path, relativePath)
      const info = await stat(absolute)
      if (!info.isFile() || info.size > MAX_BYTES) continue
      const text = await readFile(absolute, 'utf8')
      const meta = parseFrontmatter(text)
      const heading = /^#\s+(.+)$/m.exec(meta.body)
      const title = (meta.title || (heading ? heading[1] : '') || basename(relativePath, '.md')).trim()
      const tags = []
      const seenTags = new Set()
      for (const tag of meta.tags.concat(extractInlineTags(meta.body))) {
        const key = tag.toLowerCase()
        if (seenTags.has(key)) continue
        seenTags.add(key)
        tags.push(tag)
      }
      const folder = dirname(relativePath) === '.' ? '' : dirname(relativePath)
      nodes.push({
        id: `${vault.id}:${relativePath}`,
        label: title.slice(0, 140),
        path: relativePath,
        _abs: absolute,
        _rootLength: vault.path.length,
        vault: String(vault.name || vault.id || ''),
        vaultId: String(vault.id || ''),
        folder,
        tags: tags.slice(0, 10),
        degree: 0,
        mtime: info.mtime.toISOString(),
        links: extractWikiLinks(meta.body),
        aliases: meta.aliases,
      })
    } catch {
      /* unreadable note: skip it, keep the rest of the graph */
    }
  }

  const byPath = new Map()
  const byBase = new Map()
  const byAlias = new Map()
  for (const node of nodes) {
    const key = withoutExtension(node.path).toLowerCase()
    byPath.set(key, node)
    const base = basename(key).toLowerCase()
    if (!byBase.has(base)) byBase.set(base, [])
    byBase.get(base).push(node)
    for (const alias of node.aliases) {
      const aliasKey = String(alias || '').trim().toLowerCase()
      if (aliasKey !== '' && !byAlias.has(aliasKey)) byAlias.set(aliasKey, node)
    }
  }

  const edges = new Map()
  const ghosts = new Map()
  for (const node of nodes) {
    for (const raw of node.links) {
      const target = resolveLink(raw, node, byPath, byBase, byAlias)
      if (target === null) {
        if (!includeUnresolved) continue
        const label = String(raw || '').trim().slice(0, 100)
        if (label === '' || ghosts.size >= MAX_GHOSTS) continue
        const ghostKey = `${vault.id}:ghost:${label.toLowerCase()}`
        let ghost = ghosts.get(ghostKey)
        if (!ghost) {
          ghost = {
            id: ghostKey,
            label,
            path: '',
            vault: String(vault.name || vault.id || ''),
            vaultId: String(vault.id || ''),
            folder: '',
            tags: [],
            degree: 0,
            mtime: '',
            unresolved: true,
          }
          ghosts.set(ghostKey, ghost)
        }
        ghost.degree += 1
        const edgeKey = node.id < ghostKey ? `${node.id}\u0000${ghostKey}` : `${ghostKey}\u0000${node.id}`
        if (!edges.has(edgeKey)) edges.set(edgeKey, { source: node.id, target: ghostKey, kind: 'unresolved' })
        continue
      }
      if (target.id === node.id) continue
      const edgeKey = node.id < target.id ? `${node.id}\u0000${target.id}` : `${target.id}\u0000${node.id}`
      if (edges.has(edgeKey)) continue
      edges.set(edgeKey, { source: node.id, target: target.id, kind: 'link' })
      node.degree += 1
      target.degree += 1
    }
  }

  return {
    nodes: nodes.concat(Array.from(ghosts.values())),
    links: Array.from(edges.values()),
  }
}

function cleanNode(node) {
  const { links, aliases, _abs, _rootLength, ...rest } = node
  return rest
}

/**
 * A vault can be registered twice when one root contains another. The same
 * physical note then arrives with two ids. Keep the registration with the more
 * specific root (its paths read better in the UI) and rewrite edges so the
 * graph does not show every note twice.
 */
function dedupeAcrossVaults(nodes, links) {
  const winners = new Map()
  const order = []
  const alias = new Map()
  for (const node of nodes) {
    const key = String(node._abs || `${node.vaultId}:${node.path}:${node.id}`).toLowerCase()
    if (!winners.has(key)) {
      winners.set(key, node)
      order.push(key)
      continue
    }
    const current = winners.get(key)
    if ((node._rootLength || 0) > (current._rootLength || 0)) {
      alias.set(current.id, node.id)
      winners.set(key, node)
    } else {
      alias.set(node.id, current.id)
    }
  }
  const resolve = (id) => {
    let value = id
    const seen = new Set()
    while (alias.has(value) && !seen.has(value)) {
      seen.add(value)
      value = alias.get(value)
    }
    return value
  }
  const unique = order.map((key) => winners.get(key))
  const edges = new Map()
  for (const link of links) {
    const source = resolve(link.source)
    const target = resolve(link.target)
    if (source === target) continue
    const edgeKey = source < target ? `${source}\u0000${target}` : `${target}\u0000${source}`
    if (edges.has(edgeKey)) continue
    edges.set(edgeKey, { ...link, source, target })
  }
  const degree = new Map()
  for (const link of edges.values()) {
    degree.set(link.source, (degree.get(link.source) || 0) + 1)
    degree.set(link.target, (degree.get(link.target) || 0) + 1)
  }
  for (const node of unique) node.degree = degree.get(node.id) || 0
  return { nodes: unique, links: Array.from(edges.values()) }
}

function prune(nodes, links, limit) {
  if (nodes.length <= limit) return { nodes, links, truncated: false }
  const ranked = nodes
    .slice()
    .sort((a, b) => {
      if (a.unresolved !== b.unresolved) return a.unresolved ? 1 : -1
      return b.degree - a.degree || a.label.localeCompare(b.label)
    })
    .slice(0, limit)
  const keep = new Set(ranked.map((node) => node.id))
  const keptLinks = links.filter((link) => keep.has(link.source) && keep.has(link.target)).slice(0, MAX_EDGES)
  const degree = new Map()
  for (const link of keptLinks) {
    degree.set(link.source, (degree.get(link.source) || 0) + 1)
    degree.set(link.target, (degree.get(link.target) || 0) + 1)
  }
  for (const node of ranked) node.degree = degree.get(node.id) || 0
  return { nodes: ranked, links: keptLinks, truncated: true }
}

/**
 * Build a note graph for one or all registered vaults.
 *
 * @param connection resolved service connection (url/token).
 * @param args panel arguments: `vault`, `limit`, `includeUnresolved`, `force`.
 * @param callService the Host's authorized upstream caller.
 * @returns `{ ok, nodes, links, vaults, ... }` — never throws.
 */
export async function buildGraph(connection, args, callService) {
  const startedAt = Date.now()
  const vaultReply = await callService(connection, '/vaults')
  if (!vaultReply.ok) return { ok: false, reason: vaultReply.reason }
  const allVaults = Array.isArray(vaultReply.body?.vaults) ? vaultReply.body.vaults : []
  const wanted = typeof args?.vault === 'string' ? args.vault.trim() : ''
  const selected = allVaults.filter((vault) => {
    if (!vault || typeof vault.path !== 'string' || vault.path === '' || vault.enabled === false) return false
    if (wanted === '') return true
    return String(vault.id || '') === wanted || String(vault.name || '') === wanted
  })
  if (selected.length === 0) {
    return { ok: true, nodes: [], links: [], vaults: [], totalNodes: 0, totalLinks: 0, unresolved: 0, truncated: false, tookMs: Date.now() - startedAt }
  }

  const limit = Math.max(80, Math.min(MAX_NODES, Number.parseInt(String(args?.limit ?? 800), 10) || 800))
  const includeUnresolved = args?.includeUnresolved === true
  const key = `${connection.url}|${wanted}|${limit}|${includeUnresolved ? 1 : 0}`
  const now = Date.now()
  if (args?.force !== true && cache.key === key && now - cache.at < CACHE_TTL_MS && cache.data !== null) {
    return { ...cache.data, cached: true, tookMs: Date.now() - startedAt }
  }

  let nodes = []
  let links = []
  const configured = selected.map((vault) => ({
    id: String(vault.id || ''),
    name: String(vault.name || vault.id || ''),
    nodes: 0,
    links: 0,
  }))
  const maxFilesPerVault = Math.max(200, Math.ceil(MAX_FILES / selected.length))
  for (let index = 0; index < selected.length; index += 1) {
    const vault = selected[index]
    try {
      const result = await readVault(vault, maxFilesPerVault, includeUnresolved)
      nodes = nodes.concat(result.nodes)
      links = links.concat(result.links)
    } catch (error) {
      configured[index].error = error instanceof Error ? error.message : String(error)
    }
  }

  const deduped = dedupeAcrossVaults(nodes, links)
  const clean = deduped.nodes.filter((node) => node.unresolved !== true).map(cleanNode)
  const ghosts = deduped.nodes.filter((node) => node.unresolved === true).map(cleanNode)
  const vaultById = new Map(configured.map((vault) => [vault.id, vault]))
  for (const node of clean) {
    const vault = vaultById.get(node.vaultId)
    if (vault) vault.nodes += 1
  }
  const nodeVault = new Map(clean.map((node) => [node.id, node.vaultId]))
  for (const link of deduped.links) {
    const vault = vaultById.get(nodeVault.get(link.source) || '')
    if (vault) vault.links += 1
  }

  const pruned = prune(clean.concat(ghosts), deduped.links, limit)
  const payload = {
    ok: true,
    nodes: pruned.nodes,
    links: pruned.links,
    vaults: configured,
    totalNodes: pruned.nodes.length,
    totalLinks: pruned.links.length,
    unresolved: pruned.nodes.filter((node) => node.unresolved === true).length,
    truncated: pruned.truncated,
    tookMs: Date.now() - startedAt,
  }
  cache = { key, at: Date.now(), data: payload }
  return payload
}
