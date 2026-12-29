// Transforma o que está no GitHub (arquivos, pull requests e issues) em projetos com setores.
// Usado pelo aplicativo e pela receita que gera a cópia de partida.
import { SETORES, ORDEM, setorDoArquivo, tipo, PAGES, REPO } from './setores.js'

export const chave = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const PASTA = /^(jogos\/[^/]+\/[^/]+|aplicativos\/[^/]+|ferramentas\/[^/]+)\//
export const pastaDe = (p) => p.match(PASTA)?.[1] || null

export function lerFicha(corpo = '') {
  const partes = {}
  let nome = null
  for (const l of corpo.replace(/\r/g, '').split('\n')) {
    const t = l.match(/^#{2,3}\s+(.+?)\s*$/)
    if (t) { nome = t[1]; partes[nome] = '' } else if (nome) partes[nome] += l + '\n'
  }
  for (const k in partes) partes[k] = partes[k].replace(/\n---\s*\n_[\s\S]*$/, '').trim()
  const frase = corpo.match(/^>\s*\**(.+?)\**\s*$/m)?.[1] || null
  return { partes, frase }
}
const vazia = (t) => !t || (t.trim().length < 90 && /^(não tem|nao tem|não se aplica|_no response_)(?=[\s.,;:]|$)/i.test(t.trim()))

export function montar(bruto) {
  const porPasta = new Map()
  const abrir = (pasta) => {
    if (!porPasta.has(pasta)) porPasta.set(pasta, { pasta, main: [], prs: [] })
    return porPasta.get(pasta)
  }
  for (const [p, t] of bruto.main.arquivos) { const d = pastaDe(p); if (d) abrir(d).main.push([p, t]) }

  const issues = new Map(bruto.issues.map((i) => [i.n, i]))
  const issuePorNome = new Map()
  for (const i of [...bruto.issues].sort((a, b) => a.n - b.n)) if (/^###\s+Categoria/m.test(i.corpo)) issuePorNome.set(chave(i.titulo), i)
  const pastaPorNome = () => new Map([...porPasta.keys()].map((p) => [chave(p.split('/').pop()), p]))

  for (const pr of bruto.prs) {
    const tocadas = new Set(pr.arquivos.map(([, p]) => pastaDe(p)).filter(Boolean))
    tocadas.forEach(abrir)
    const alvo = pr.fecha && issues.get(pr.fecha)
    const dona = alvo && pastaPorNome().get(chave(alvo.titulo))
    if (dona) tocadas.add(dona)
    for (const d of tocadas) {
      let arqs = pr.arquivos.filter(([, p]) => pastaDe(p) === d)
      const fora = !arqs.length
      // Pull request do projeto que só mexe em material guardado em outra pasta, como uma ferramenta.
      if (fora) arqs = pr.arquivos.filter(([, p]) => pastaDe(p))
      if (arqs.length) abrir(d).prs.push({ ...pr, arquivos: arqs, fora, dono: d === dona })
    }
  }

  const projetos = []
  for (const g of porPasta.values()) {
    const slug = g.pasta.split('/').pop()
    projetos.push(projeto(g, slug, issuePorNome.get(chave(slug)), bruto))
    issuePorNome.delete(chave(slug))
  }
  // Pedidos abertos que ainda não têm pasta também são projetos: estão na fase da ideia.
  for (const [k, i] of issuePorNome) if (i.aberta) projetos.push(projeto({ pasta: null, main: [], prs: [] }, i.titulo, i, bruto, k))
  const peso = (p) => (p.prs.length ? 0 : 1)
  return projetos.sort((a, b) => peso(a) - peso(b) || a.nome.localeCompare(b.nome, 'pt-BR'))
}

// Pastas não têm acento. O nome mostrado tem.
const ACENTOS = { Laboratorio: 'Laboratório', Estudio: 'Estúdio', estudio: 'Estúdio', personagens: 'de Personagens', Noticias: 'Notícias', Caca: 'Caça', Reproducao: 'Reprodução', Missao: 'Missão' }
const acentuar = (n) => n.split(' ').map((p) => ACENTOS[p] || p).join(' ').replace('Caça a ', 'Caça à ')
const CLASSES = { jogos: 'Jogo', aplicativos: 'Aplicativo', ferramentas: 'Ferramenta' }
function projeto(g, slug, issue, bruto, id = chave(slug)) {
  const extra = bruto.fichas?.[g.pasta] || {}
  const ficha = lerFicha(issue?.corpo)
  const classe = g.pasta ? CLASSES[g.pasta.split('/')[0]] : /aplicativos/i.test(ficha.partes.Categoria || '') ? 'Aplicativo' : 'Jogo'
  const main = g.main.length && versao({ id: 'publicada', sha: bruto.main.sha, base: g.pasta, arquivos: g.main, mudancas: [] })
  const prs = [...g.prs].sort((a, b) => (a.atualizado < b.atualizado ? 1 : -1)).map((pr) => {
    const mapa = new Map(pr.fora ? [] : g.main)
    for (const [st, p, t, antes] of pr.arquivos) { if (antes) mapa.delete(antes); if (st === 'removed') mapa.delete(p); else mapa.set(p, t || 0) }
    const v = versao({ id: 'pr' + pr.n, sha: pr.sha, base: pr.fora ? '' : g.pasta, arquivos: [...mapa], mudancas: pr.arquivos })
    // O estudo fica em outra pasta: soma o material do projeto que continua valendo.
    if (pr.fora && main) for (const s of ORDEM) v.setores[s].push(...main.setores[s])
    return Object.assign(v, { pr: pr.n, titulo: pr.titulo, ramo: pr.ramo, atualizado: pr.atualizado, fora: pr.fora })
  })
  const proto = g.main.some(([p]) => p === g.pasta + '/PROTOTIPO.md') || (!main && prs[0]?.temProto)
  const publicado = main && main.jogar && !proto && !extra.foraDoSite
  const fase = publicado ? 'Publicado' : extra.foraDoSite && main && !proto ? 'Em uso' : proto ? 'Protótipo' : main?.jogar || prs[0]?.jogar ? 'Em criação' : 'Na ideia'
  if (main?.jogar && !extra.foraDoSite) main.jogar = PAGES + g.pasta + '/'
  const p = {
    id, slug, pasta: g.pasta, classe, issue: issue && { n: issue.n, aberta: issue.aberta }, ficha,
    nome: extra.nome || acentuar(slug.replaceAll('-', ' ')), frase: extra.frase || ficha.frase?.replaceAll('**', '') || null,
    fase, publicado: !!publicado, main: main || null, prs,
  }
  p.versoes = [...prs, ...(main ? [main] : [])]
  if (!p.versoes.length) p.versoes = [versao({ id: 'ideia', sha: null, base: '', arquivos: [], mudancas: [] })]
  for (const v of p.versoes) v.trocas = trocas(p, v)
  p.capa = capa(p, extra, bruto.main.sha)
  return p
}

function versao({ id, sha, base, arquivos, mudancas }) {
  const setores = Object.fromEntries(ORDEM.map((s) => [s, []])), mudou = Object.fromEntries(ORDEM.map((s) => [s, []]))
  const rel = (p) => (base ? p.slice(base.length + 1) : p.replace(PASTA, ''))
  const estado = new Map(mudancas.map(([st, p]) => [p, st]))
  for (const [p, tam] of arquivos) {
    const s = setorDoArquivo(rel(p))
    if (s) setores[s].push({ p, rel: rel(p), sha, tam, tipo: tipo(p), st: estado.get(p) || null })
  }
  for (const [st, p, tam] of mudancas) {
    const s = setorDoArquivo(rel(p))
    if (s) mudou[s].push({ p, rel: rel(p), sha, tam, tipo: tipo(p), st })
  }
  const raiz = base ? arquivos.find(([p]) => p === base + '/index.html') : null
  const solto = !raiz && mudancas.map(([st, p]) => (st !== 'removed' ? p : '')).find((p) => /\/index\.html$/.test(p))
  const pag = raiz?.[0] || solto || null
  return { id, sha, setores, mudou, temProto: arquivos.some(([p]) => p === base + '/PROTOTIPO.md'), jogar: pag && sha ? `https://raw.githack.com/${REPO}/${sha}/${pag}` : null }
}

export const usa = (p, v, s) => {
  if (v.setores[s].length) return 'tem'
  if (p.fora?.includes(s)) return 'nao'
  const textos = SETORES[s].ficha.map((k) => p.ficha.partes[k]).filter((t) => t !== undefined)
  if (textos.length && textos.every(vazia)) return 'nao'
  if (textos.some((t) => !vazia(t))) return 'ficha'
  return 'falta'
}
// Por que o setor não se aplica: a frase da ficha ou a escolha feita no aparelho.
export const motivo = (p, s) => {
  if (p.fora?.includes(s)) return 'Você marcou neste aparelho.'
  const t = SETORES[s].ficha.map((k) => p.ficha.partes[k]).find((t) => t?.trim())?.trim()
  return t && !/^_no response_$/i.test(t) ? `A ficha diz: “${t.replace(/[*_`]/g, '')}”` : 'Ficou em branco na ficha.'
}
export const trechos = (p, s) => SETORES[s].ficha.map((k) => [k, p.ficha.partes[k]]).filter(([, t]) => !vazia(t))

// Uma troca nasce quando um setor muda e o vizinho que depende dele não mudou no mesmo pull request.
function trocas(p, v) {
  const lista = []
  for (const de of ORDEM) {
    const peso = v.mudou[de].filter((a) => !/(^|\/)README\.md$/i.test(a.rel))
    if (!peso.length) continue
    for (const para of SETORES[de].afeta) {
      if (['nao', 'falta'].includes(usa(p, v, para))) continue
      lista.push({ de, para, arquivos: peso, junto: v.mudou[para].length > 0 })
    }
  }
  return lista
}

export const cru = (sha, p) => `https://raw.githubusercontent.com/${REPO}/${sha}/${p.split('/').map(encodeURIComponent).join('/')}`
function capa(p, extra, sha) {
  if (extra.capa) return cru(sha, extra.capa)
  const v = p.versoes[0], todos = ORDEM.flatMap((s) => v.setores[s]).filter((a) => a.tipo === 'imagem' && a.tam < 1.5e6)
  for (const r of [/^capa\./, /icone-512\.png$/, /(^|\/)(icone|icon)[^/]*\.(png|svg)$/, /apple-touch-icon/, /arte\/referencia/, /./]) {
    const a = todos.find((x) => r.test(x.rel)); if (a) return cru(a.sha, a.p)
  }
  return null
}
