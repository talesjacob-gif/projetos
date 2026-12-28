import assert from 'node:assert/strict'
import fs from 'node:fs'
import { checkUpdates, repo } from '../catalogo.js'
import { trajectory } from '../ensaio.js'
import { material, sectors } from '../salas.js'
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'))
const base = read('../acervo.json'),
  projects = base.projects
const project = (n, list = projects) => list.find((p) => p.id === n)
assert.equal(new Set(projects.map((p) => p.id)).size, projects.length)
assert.equal(sectors.length, 11)
for (const p of projects) {
  for (const r of sectors) {
    const m = material(p, r.id, p.prs[0])
    assert(m.body || r.start)
    if (m.img) assert(fs.existsSync(new URL('../' + m.img, import.meta.url)), m.img)
  }
  if (p.cover) assert(fs.existsSync(new URL('../' + p.cover, import.meta.url)))
}
const tests = [0, 1, 2].map((choice) => trajectory(choice))
assert.deepEqual(
  tests.map((t) => t.ok),
  [false, true, true],
)
assert.equal(tests[1].edge, tests[0].edge)
assert.equal(tests[0].flight, tests[2].flight)
assert.equal(trajectory(1, 82).ok, false)
assert.equal(trajectory(1, 100).ok, true)
for (const f of [30, 60, 120]) {
  const { flight, point } = tests[1]
  assert.deepEqual(point(Math.min(flight, Math.ceil(flight * f) / f)), point(flight))
}
const tracked = project(99),
  original = JSON.stringify(base)
const b = tracked.prs[0],
  sha = 'd'.repeat(40)
const fixtures = {
  issues: [
    {
      number: 99,
      title: tracked.name,
      body: '### Categoria\nQuebra-cabeça',
      updated_at: tracked.updated,
      state: 'closed',
    },
    { number: 190, title: 'Jogo-Novo', body: '### Categoria\nAção\n### Objetivo\nMarcar um ponto.' },
  ],
  pulls: [
    {
      number: b.n,
      title: b.title,
      head: { sha: b.sha },
      base: { repo: { full_name: repo } },
      body: 'Closes #99',
    },
    {
      number: 191,
      title: 'Mudança na tela',
      head: { sha },
      base: { repo: { full_name: repo } },
      body: 'Closes #190',
    },
  ],
  main: { sha: base.sha },
  'catalogo.json': [],
  'aplicativos.json': [],
  'previas.json': {},
}
const previous = globalThis.fetch
try {
  globalThis.fetch = async (url, conf) => {
    assert.equal(conf.method || 'GET', 'GET')
    assert.equal(conf.credentials, 'omit')
    const name = new URL(url).pathname.split('/').pop()
    return new Response(JSON.stringify(fixtures[name]))
  }
  const next = await checkUpdates(base)
  assert.equal(JSON.stringify(base), original)
  assert.equal(project(99, next.projects).prs[0].n, 125)
  assert.equal(project(190, next.projects).prs[0].sha, sha)
  assert.equal(project(190, next.projects).goal, 'Marcar um ponto.')
  assert.equal(project(127, next.projects).prs.length, 0)
  globalThis.fetch = async () => new Response('', { status: 403 })
  await assert.rejects(checkUpdates(base), /GitHub 403/)
  assert.equal(JSON.stringify(base), original)
} finally {
  globalThis.fetch = previous
}
console.log(
  'OK · ' +
    projects.length +
    ' fichas, 11 setores, arquivos, decisões e atualização simulada com PR aberto em pedido fechado.',
)
