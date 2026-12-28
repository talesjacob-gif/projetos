// Leituras públicas. Versão de código e pacote de teste têm identificadores distintos.
export const repo = 'talesjacob-gif/projetos',
  git = 'https://github.com/' + repo,
  site = 'https://talesjacob-gif.github.io/projetos/'
export const clean = (s) =>
  (s || '')
    .replace(/<!--[^]*?-->/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/(\*\*|\x60|^ *[-#>]+ |^\s*\[.\] |\| *:?[-: ]+\|)/gm, '')
    .replace(/\s*\|\s*/g, ' · ')
    .replace(/( · ){2,}/g, ' · ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[·\s]+|[·\s]+$/g, '')
export const textCut = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s)
export function sections(body = '') {
  const parts = body.replace(/\r/g, '').split(/^#{2,4}\s+(.+)\n/gm),
    find = (re) => {
      for (let i = 1; i < parts.length; i += 2)
        if (re.test(parts[i])) return textCut(clean(parts[i + 1]), 550)
      return ''
    }
  return {
    plano: find(/objetivo|^ideia/i) || textCut(clean(parts[0]), 310),
    regras: find(/^pilares|mecânica|como funciona/i),
    codigo: find(/^tecnologia|arquitetura|implementação/i),
    arte: find(/como .*parecer|visual|direção de arte/i),
    elenco: find(/^personagens/i),
    mundo: find(/^cenários/i),
    texto: find(/^história|narrativa/i),
    som: find(/^sons|^áudio/i),
    tela: find(/jogabilidade|controles|interface/i),
    teste: find(/reprova se|como testar|aceite/i),
    entrega: find(/^entrega/i),
  }
}
export function pull(n, title, body, sha) {
  const s = (title + ' ' + body.slice(0, 1100)).toLowerCase()
  const affected = [
    'teste',
    ...Object.entries({
      arte: /visual|ícone|arte |cor(es)? |iluminaç/,
      elenco: /avatar|personage|expressõ|modelo 3|pinguim|pasqualin/,
      mundo: /cenário|fase|sala|capítulo/,
      tela: /gesto|toque|dedo|tela|controles|peça/,
      som: /som |áudio|barulho/,
      texto: /diálogo|texto |fala|conteúdo|fresta/,
      regras: /alcance|encaixe|regra|mecânica|giro|puzzle|terceira luz/,
      codigo: /offline|corrigid|script|código|cache|exportação/,
      entrega: /exportação|offline|distribui/,
    })
      .filter(([, re]) => re.test(s))
      .map(([k]) => k),
  ]
  return {
    n,
    title,
    sha,
    affected,
    note: textCut(clean(body.replace(/^(closes|refs)\s+#\d+.*$/gim, '')), 320),
  }
}
const api = 'https://api.github.com/repos/' + repo + '/'
async function read(path) {
  const ctrl = new AbortController(),
    timer = setTimeout(() => ctrl.abort(), 10000)
  try {
    const r = await fetch(path, {
      cache: 'no-store',
      signal: ctrl.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!r.ok) throw Error('GitHub ' + r.status)
    return await r.json()
  } finally {
    clearTimeout(timer)
  }
}
export async function checkUpdates(base) {
  const [issues, prs, main, links, apps, previews] = await Promise.all([
    read(api + 'issues?state=all&per_page=100&sort=created'),
    read(api + 'pulls?state=open&per_page=100'),
    read(api + 'commits/main'),
    ...['catalogo', 'aplicativos', 'previas'].map((s) => read(site + s + '.json')),
  ])
  const data = JSON.parse(JSON.stringify(base)),
    list = data.projects
  for (const i of issues) {
    if (i.pull_request || !i.body || !/^### (Categoria|Objetivo do pedido)/m.test(i.body)) continue
    let p = list.find((x) => x.id === i.number)
    if (!p) {
      p = {
        id: i.number,
        name: i.title.replaceAll('-', ' '),
        folder: i.title,
        type: /### Categoria\s+Aplicativo/i.test(i.body) ? 'Aplicativo' : 'Jogo',
        prs: [],
        stage: 'Pedido',
      }
      list.push(p)
    }
    if (!p.updated || p.updated !== i.updated_at) {
      p.source = sections(i.body)
      p.goal = p.goal || p.source.plano || p.name
      p.updated = i.updated_at
    }
  }
  for (const p of list) {
    const prev = p.prs
    const changes = prs.filter(
      (pr) =>
        pr.base?.repo?.full_name === repo &&
        (pr.body || '').match(new RegExp('^(closes|fixes|refs|resolves)\\s+#' + p.id + '\\b', 'im')),
    )
    p.prs = changes.map(
      (pr) =>
        prev.find((v) => v.n === pr.number && v.sha === pr.head.sha) ||
        pull(pr.number, pr.title, pr.body || '', pr.head.sha),
    )
    const app = apps.find((a) => a.pasta === p.folder)
    const game = links.find(([c, n]) => n === p.folder)
    if (!p.path && (app || game)) {
      p.path = app ? 'aplicativos/' + app.pasta + '/' : 'jogos/' + game.join('/') + '/'
      p.rev = main.sha
      p.stage = app?.prototipo ? 'Protótipo' : 'Publicado'
    }
    const a = previews[p.id]
    if (a && /^[a-f0-9]{24}$/.test(a.codigo) && p.prs.some((v) => v.n === a.pr))
      p.demo = { path: 'testes/' + a.codigo + '/', sha: a.versao, pr: a.pr }
    if (!p.prs.length && prev.length) p.stage = p.path ? p.stage : 'Pedido'
  }
  if (main.sha !== base.sha) {
    const diff = await read(api + 'compare/' + base.sha + '...' + main.sha)
    for (const p of list)
      if (p.path && p.id !== 152 && diff.files.some((f) => f.filename.startsWith(p.path))) {
        p.rev = main.sha
        p.fresh = true
      }
  }
  data.sha = main.sha
  return data
}
