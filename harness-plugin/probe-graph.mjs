import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { buildGraph } from './graph.js'

const root = await mkdtemp(join(tmpdir(), 'quote-graph-fixture-'))

try {
  const notes = join(root, 'notes')
  await mkdir(notes)
  const alphaPath = join(notes, 'alpha.md')
  const betaPath = join(notes, 'beta.md')
  const alpha = '---\ntitle: Alpha title\ntags:\n  - engineering\n---\n# Alpha\nBody sentinel: LOCAL_ONLY_BODY_SENTINEL\nSee [[Second|Beta note]].\n'
  const beta = '---\naliases: [Second]\n---\n# Beta\n'
  await writeFile(alphaPath, alpha, 'utf8')
  await writeFile(betaPath, beta, 'utf8')
  const beforeAlpha = await readFile(alphaPath)
  const beforeBeta = await readFile(betaPath)
  let serviceCalls = 0

  const graph = await buildGraph(
    { url: 'http://127.0.0.1:43117' },
    { force: true, includeUnresolved: true },
    async (_connection, route) => {
      serviceCalls += 1
      assert.equal(route, '/vaults')
      return {
        ok: true,
        body: {
          vaults: [{ id: 'fixture', name: 'Fixture Vault', path: root, enabled: true }],
        },
      }
    },
  )

  assert.equal(serviceCalls, 1)
  assert.equal(graph.ok, true)
  assert.equal(graph.totalNodes, 2)
  assert.equal(graph.totalLinks, 1)
  assert.equal(graph.links[0].kind, 'link')

  const alphaNode = graph.nodes.find((node) => node.label === 'Alpha title')
  assert.ok(alphaNode)
  assert.equal(alphaNode.path, 'notes/alpha.md')
  assert.deepEqual(alphaNode.tags, ['engineering'])

  const payload = JSON.stringify(graph)
  assert.equal(payload.includes(root), false, 'graph response must not contain the absolute vault root')
  assert.equal(payload.includes('LOCAL_ONLY_BODY_SENTINEL'), false, 'graph response must not contain note body text')
  for (const node of graph.nodes) assert.equal(isAbsolute(node.path), false)

  assert.deepEqual(await readFile(alphaPath), beforeAlpha, 'graph generation must not modify notes')
  assert.deepEqual(await readFile(betaPath), beforeBeta, 'graph generation must not modify notes')
  console.log('PASS graph fixture: wikilinks and aliases resolve; paths are relative; note body and absolute root are absent; files are unchanged.')
} finally {
  const base = resolve(tmpdir())
  const target = resolve(root)
  const relativeTarget = relative(base, target)
  if (!relativeTarget || relativeTarget.startsWith('..') || isAbsolute(relativeTarget)) {
    throw new Error('Refusing to remove a path outside the OS temporary directory')
  }
  await rm(target, { recursive: true, force: true })
}
