// Lê o repositório público direto do GitHub, sem chave. Só leitura.
import { REPO } from './setores.js'
const API = `https://api.github.com/repos/${REPO}/`
const DONOS = ['OWNER', 'MEMBER', 'COLLABORATOR']
const UTIL = (p) => /^(jogos|aplicativos|ferramentas)\//.test(p) && !/(\.import|\.uid)$/.test(p)

export async function lerGitHub(buscar, fichas) {
  const [ref, abertos, ...paginas] = await Promise.all([
    buscar('git/ref/heads/main'), buscar('pulls?state=open&per_page=50'),
    buscar('issues?state=all&per_page=100&page=1'), buscar('issues?state=all&per_page=100&page=2'), buscar('issues?state=all&per_page=100&page=3'),
  ])
  const sha = ref.object.sha
  const arvore = (await buscar(`git/trees/${sha}?recursive=1`)).tree.filter((x) => x.type === 'blob' && UTIL(x.path))
  const daMain = new Map(arvore.map((x) => [x.path, x.sha]))
  const prs = await Promise.all(abertos.filter((p) => !p.draft && p.head.repo?.full_name === REPO && DONOS.includes(p.author_association)).map(async (p) => {
    let arquivos = (await buscar(`pulls/${p.number}/files?per_page=100`)).map((f) => [f.status, f.filename, null, f.status === 'renamed' ? f.previous_filename : null])
    const ramo = new Map((await buscar(`git/trees/${p.head.sha}?recursive=1`)).tree.filter((x) => x.type === 'blob' && UTIL(x.path)).map((x) => [x.path, x]))
    // Acima de 100 arquivos, compara as duas árvores em vez de pedir dezenas de páginas.
    if (arquivos.length === 100) {
      const pastas = new Set(arquivos.map(([, f]) => f.split('/').slice(0, f.startsWith('jogos/') ? 3 : 2).join('/') + '/').filter(UTIL))
      arquivos = [...ramo.values()].filter((x) => [...pastas].some((d) => x.path.startsWith(d)) && daMain.get(x.path) !== x.sha).map((x) => [daMain.has(x.path) ? 'modified' : 'added', x.path])
    }
    arquivos = arquivos.filter(([, f]) => UTIL(f)).map(([st, f, , antes]) => (antes ? [st, f, ramo.get(f)?.size || 0, antes] : [st, f, ramo.get(f)?.size || 0]))
    return { n: p.number, titulo: p.title, sha: p.head.sha, ramo: p.head.ref, atualizado: p.updated_at, fecha: +((p.body || '').split('\n')[0].match(/^(?:Closes|Refs)\s+#(\d+)/i)?.[1] || 0), arquivos }
  }))
  const issues = paginas.flat().filter((i) => !i.pull_request && DONOS.includes(i.author_association))
    .map((i) => ({ n: i.number, titulo: i.title, aberta: i.state === 'open', corpo: i.body || '' }))
  return { lido: new Date().toISOString(), main: { sha, arquivos: arvore.map((x) => [x.path, x.size]) }, prs, issues, fichas }
}

const GUARDADO = 'estudio-de-projetos/leitura', VALE = 10 * 60e3
export async function copia() {
  const base = await (await fetch('dados/copia.json')).json()
  try {
    const g = JSON.parse(localStorage.getItem(GUARDADO))
    if (g?.lido > base.lido) return { ...g, fichas: base.fichas }
  } catch {}
  return base
}
export async function aoVivo(atual, forcar = false) {
  if (!forcar && Date.now() - Date.parse(atual.lido) < VALE) return null
  const novo = await lerGitHub(async (c) => {
    const r = await fetch(API + c, { headers: { Accept: 'application/vnd.github+json' } })
    if (!r.ok) throw Error(r.status === 403 || r.status === 429 ? 'O GitHub limitou as leituras desta rede. Tente de novo em alguns minutos.' : 'O GitHub não respondeu (' + r.status + ').')
    return r.json()
  }, atual.fichas)
  try { const { fichas, ...resto } = novo; localStorage.setItem(GUARDADO, JSON.stringify(resto)) } catch {}
  return novo
}
