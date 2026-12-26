export const repo = 'talesjacob-gif/projetos'
export const git = 'https://github.com/' + repo
const raw = 'https://raw.githubusercontent.com/' + repo + '/'
const autores = new Set(['talesjacob-gif', 'github-actions[bot]', 'muse-estudio'])

export function agrupar(issues) {
  const prs = issues.filter((i) => i.pr)
  const projetos = issues
    .filter((i) => !i.pr)
    .map((i) => {
      const associados = prs.filter((pr) =>
        pr.body
          .split(/\n\s*\n/)[0]
          .split('\n')
          .some((l) => /^(Closes|Refs)\s/i.test(l) && new RegExp('#' + i.number + '\\b').test(l)),
      )
      const eventos = i.comments.filter((c) => autores.has(c.login))
      const artes = []
      let jogo, video, escolha
      for (const c of eventos) {
        const links = c.body.match(/https:\/\/[^\s)>"'\]]+/g) || []
        for (const link of links) {
          if (
            /^https:\/\/raw\.githack\.com\/talesjacob-gif\/projetos\/[a-f0-9]{40}\/jogos\/[\w%.-]+\/[\w%.-]+\/index\.html$/.test(
              link,
            ) ||
            /^https:\/\/talesjacob-gif\.github\.io\/estudio-play\/testes\/[a-f0-9]{24}\/$/.test(link)
          )
            jogo = link
          if (
            link.startsWith(raw) &&
            /^[a-f0-9]{40}\/ferramentas\/estudio-personagens\/validacao\/[\w-]+\.mp4$/.test(
              link.slice(raw.length),
            )
          )
            video = link.slice(raw.length)
        }
        if (c.login !== 'github-actions[bot]') continue
        const imagens = links.filter(
          (l) => l.startsWith(raw) && /^[a-f0-9]{40}\/[123]\.jpg$/.test(l.slice(raw.length)),
        )
        if (imagens.length) artes.push(imagens.map((l) => l.slice(raw.length)))
        const n = c.body.match(/Imagem ([123]) escolhida e guardada/i)?.[1]
        if (n) escolha = artes.at(-1)?.find((x) => x.endsWith('/' + n + '.jpg'))
      }
      const editor = associados.find((pr) => /Estúdio de Personagens/i.test(pr.title))
      const capa = escolha || artes.at(-1)?.[0]
      const estado = video
        ? 'Movimento em 3D para conferir'
        : escolha
          ? 'Imagem ' + escolha.at(-5) + ' escolhida'
          : capa
            ? 'Propostas de arte disponíveis'
            : jogo
              ? 'Prévia disponível'
              : 'Pedido aberto'
      return { ...i, associados, jogo, video, editor, artes, capa, escolha, estado }
    })
  return { projetos, outros: prs.filter((pr) => !projetos.some((p) => p.associados.includes(pr))) }
}

export async function atualizarPublico() {
  async function lista(caminho) {
    const itens = []
    for (let n = 1; n <= 20; n++) {
      const resposta = await fetch(
        'https://api.github.com/repos/' + repo + '/' + caminho + 'per_page=100&page=' + n,
        { credentials: 'omit', cache: 'no-store' },
      )
      if (!resposta.ok) throw Error('GitHub indisponível ou limite de consultas atingido.')
      const parte = await resposta.json()
      itens.push(...parte)
      if (parte.length < 100) return itens
    }
    throw Error('Lista incompleta.')
  }
  const abertas = await lista('issues?state=open&sort=updated&')
  const issues = []
  for (const i of abertas) {
    const cs = i.comments ? await lista('issues/' + i.number + '/comments?') : []
    issues.push({
      number: i.number,
      title: i.title,
      body: i.body || '',
      updated_at: i.updated_at,
      pr: !!i.pull_request,
      comments: cs.map((c) => ({
        login: c.user.login,
        body: c.body,
        url: c.html_url,
        date: c.created_at,
      })),
    })
  }
  return { issues, hora: Date.now() }
}
