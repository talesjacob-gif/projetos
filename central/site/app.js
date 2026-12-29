import { agrupar, organizar, atualizarPublico, consultarPrevias, git, repo } from './projetos.mjs'

const $ = (id) => document.getElementById(id)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const urlMaterial = (caminho) => '/api/material/' + caminho
const nome = (p) => esc(p.title.replaceAll('-', ' '))
const editor = '/ferramentas/estudio-personagens/'
const papeis = {
  Muse: 'Direção criativa',
  Codex: 'Desenvolvimento',
  Claude: 'Revisão independente',
  Reunião: 'Pauta e decisões da equipe',
}
const data = (x) =>
  new Date(x).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
const dinheiro = (centavos) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const fora = ' target="_blank" rel="noopener noreferrer"'
const seta =
  '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 14 14 2M3 2h11v11"/></svg>'
const externo = (url, titulo, classe = 'btn') =>
  '<a class="' + classe + '" href="' + esc(url) + '"' + fora + '>' + esc(titulo) + ' ' + seta + '</a>'
const foto = (c, classe = '') =>
  '<img class="' + classe + '" src="' + urlMaterial(c) + '" alt="" data-remoto="' + c + '">'
const linha = (href, titulo, sub, simbolo, imagem) =>
  '<a class="row" href="' +
  esc(href) +
  '"' +
  (href.startsWith('https://') ? fora : '') +
  '>' +
  (imagem
    ? foto(imagem, 'thumb')
    : '<b class="tile">' + (simbolo === '↗' ? seta : esc(simbolo)) + '</b>') +
  '<span><strong>' +
  titulo +
  '</strong><small>' +
  esc(sub) +
  '</small></span></a>'
const vazio = (t) => '<div class="box">' + esc(t) + '</div>'
const botao = (acao, t, classe = '') =>
  '<button class="' + classe + '" data-acao="' + esc(acao) + '">' + esc(t) + '</button>'
const pares = (s) => '<div class="actions">' + s + '</div>'
const resumo = (t, b) => '<details><summary>' + esc(t) + '</summary><p>' + esc(b) + '</p></details>'
const registro = (r) =>
  '<div class="box"><small>' +
  esc(r.autor) +
  ' · ' +
  data(r.quando.replace(' ', 'T') + 'Z') +
  '</small><p>' +
  esc(r.texto) +
  '</p>' +
  (r.valor ? '<b>' + r.canal + ' · ' + dinheiro(r.valor) + '</b>' : '') +
  pares(botao('copiar:' + r.id, 'Copiar')) +
  '</div>'

let painel,
  projetos,
  outros,
  entregas,
  p,
  pagina,
  canal,
  registros,
  arquivos,
  selecao = 0,
  geracao = 0
const view = $('view')
async function api(path, item) {
  const r = await fetch(
    '/api/' + path,
    item
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Estudio': '1' },
          body: JSON.stringify(item),
        }
      : { cache: 'no-store' },
  )
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => ({}))).erro || 'Não foi possível concluir. Confira a conexão.',
    )
  return r.json()
}
function abrir(html) {
  $('info').innerHTML = html
  if (!$('modal').open) $('modal').showModal()
}
function erro(e) {
  if (view.inert) {
    view.innerHTML = vazio('Não foi possível carregar esta tela. Tente atualizar.')
    view.inert = false
  }
  abrir(vazio(e.message))
}
function mostrarDados(d, previas) {
  painel = { ...d, previas: previas ?? painel?.previas ?? d.previas }
  ;({ projetos, outros } = agrupar(painel.issues, painel.previas, painel.privado))
  entregas = organizar(painel.entregas, painel.previas, painel.privado)
  $('status').textContent = painel.hora
    ? 'GitHub · ' + (d.atual ? 'atualizado nesta sessão' : 'cópia de') + ' ' + data(d.hora)
    : 'Toque em ↻ para consultar o GitHub.'
  if (!previas)
    $('status').textContent += painel.previas
      ? ' · Estúdio Play em cache'
      : ' · Estúdio Play indisponível'
}
async function atualizarPainel() {
  if (!painel.github && painel.privado) throw Error('Ative --github-cli ou ESTUDIO_GITHUB no servidor da Central.')
  if (!painel.github) return { ...painel, ...(await atualizarPublico()) }
  await api('sincronizar', {})
  return api('painel')
}
$('refresh').onclick = async () => {
  if ($('texto')?.value && !confirm('Atualizar e descartar o texto ainda não salvo?')) return
  $('refresh').disabled = true
  $('status').textContent = 'Consultando o GitHub…'
  try {
    const [pedidos, catalogo] = await Promise.allSettled([atualizarPainel(), consultarPrevias()])
    mostrarDados(pedidos.value ? { ...pedidos.value, atual: true } : painel, catalogo.value)
    await render()
    if (pedidos.status === 'rejected') erro(pedidos.reason)
  } catch (e) {
    erro(e)
  } finally {
    $('refresh').disabled = false
  }
}
document.addEventListener(
  'error',
  (e) => {
    const img = e.target
    if (img.dataset?.remoto && !painel.github && !painel.privado) {
      img.src = 'https://raw.githubusercontent.com/' + repo + '/' + img.dataset.remoto
      delete img.dataset.remoto
    }
  },
  true,
)

function hero(projeto, detalhe = false) {
  const titulo = nome(projeto)
  const texto = detalhe ? 'Conferir pedido ' + seta : 'Abrir projeto ›'
  const destino = detalhe ? git + '/issues/' + projeto.number : '#projeto/' + projeto.number
  return (
    '<a class="hero" href="' +
    destino +
    '"' +
    (detalhe ? fora : '') +
    '>' +
    (projeto.capa ? foto(projeto.capa) : '') +
    '<span class="eyebrow">Pedido #' +
    projeto.number +
    '</span><b>' +
    titulo +
    '</b><span>' +
    esc(projeto.estado) +
    '</span><em>' +
    texto +
    '</em></a>'
  )
}
function atalhoJogo(i) {
  return (
    '<a class="row jogar" href="' +
    esc(i.jogo) +
    '"' +
    fora +
    '>' +
    (i.capa ? foto(i.capa, 'thumb') : '<b class="tile">#' + i.number + '</b>') +
    '<span><strong>' +
    nome(i) +
    '</strong><small>Estúdio Play · ' +
    esc(i.previa.versao.slice(0, 7)) +
    '</small></span><b>Jogar</b></a>'
  )
}
function atalhoEntrega(i) {
  const capa = projetos.find((x) => x.number === i.pedido)?.capa
  const situacao = i.revisao ? 'Revisão de projeto pronto' : i.prototipo ? 'Protótipo' : i.pr ? 'Em criação' : i.tipo
  const detalhe = i.pr
    ? 'versão ' + i.versao.slice(0, 7) + ' · PR #' + i.pr + (i.rascunho ? ' em rascunho' : '')
    : i.naMain
      ? 'já na main'
      : ''
  return (
    '<a class="row jogar" href="' + esc(i.url) + '"' + fora + '>' +
    (capa ? foto(capa, 'thumb') : '<b class="tile">' + esc(i.nome[0]) + '</b>') +
    '<span><strong>' + esc(i.nome) + '</strong><small>' +
    esc([situacao, detalhe].filter(Boolean).join(' · ')) +
    '</small></span><b>' + (i.tipo === 'Jogo' ? 'Jogar' : 'Abrir') + '</b></a>'
  )
}
const titulo = (t, itens) => '<h2>' + t + ' <small>' + itens.length + '</small></h2>'
function secaoTeste() {
  return titulo('Em teste', entregas.teste) +
    (entregas.teste.map(atalhoEntrega).join('') || vazio('Nenhuma versão em teste agora.'))
}
function secaoProntos() {
  return titulo('Prontos', entregas.prontos) + entregas.prontos.map(atalhoEntrega).join('')
}
function secaoFora() {
  if (!entregas.fora.length) return ''
  return titulo('Ainda não dá para abrir', entregas.fora) +
    entregas.fora
      .map((i) => linha(git + '/pull/' + i.pr, esc(i.nome), i.motivo, '#' + i.pr))
      .join('')
}
function lista(hoje) {
  const abertos = hoje ? projetos.slice(1) : projetos
  // Uma cópia antiga dos pedidos não tem as entregas. Até o próximo ↻, vale a lista anterior.
  const jogaveis = entregas ? [] : projetos.filter((i) => i.previa)
  const listadas = new Set((entregas?.fora || []).map((i) => i.pr))
  const propostas = outros.filter((i) => !listadas.has(i.number) && !entregas?.teste.some((t) => t.pr === i.number))
  return (
    '<h1>' +
    (hoje ? 'Para você conferir' : 'Projetos') +
    '</h1>' +
    (!projetos.length ? vazio('Nenhum pedido aberto nesta consulta.') : hoje ? hero(projetos[0]) : '') +
    (hoje && jogaveis.length ? '<h2>Testar agora</h2>' + jogaveis.map(atalhoJogo).join('') : '') +
    (entregas ? secaoTeste() + (hoje ? '' : secaoProntos()) + secaoFora() : '') +
    (abertos.length && (hoje || entregas) ? '<h2>' + (hoje ? 'Em andamento' : 'Pedidos abertos') + '</h2>' : '') +
    abertos
      .map((i) =>
        linha(
          '#projeto/' + i.number,
          nome(i),
          i.estado + (i.previa ? ' · Jogar no Estúdio Play' : ''),
          '#' + i.number,
          i.capa,
        ),
      )
      .join('') +
    (propostas.length ? '<h2>Outras propostas</h2>' : '') +
    propostas
      .map((i) => linha(git + '/pull/' + i.number, esc(i.title), 'Revisar no GitHub', '#' + i.number))
      .join('') +
    '<h2>Estúdio</h2>' +
    linha('#ideias/0', 'Banco de ideias', 'Anotar sem iniciar produção', '✧') +
    linha('#gestao/0', 'Gestão geral', 'Custos e receitas do Estúdio', 'R$')
  )
}
function seletor() {
  return (
    '<select id="escolha" aria-label="Projeto">' +
    [{ number: 0, title: 'Estúdio · Geral' }, ...projetos]
      .map(
        (i) =>
          '<option value="' +
          i.number +
          '" ' +
          (i.number === selecao ? 'selected' : '') +
          '>' +
          nome(i) +
          '</option>',
      )
      .join('') +
    '</select>'
  )
}
function conversa() {
  const modelo = painel.modelos[canal]
  const salas = Object.keys(papeis)
    .map(
      (t, i) =>
        '<a href="#equipe/' +
        selecao +
        '/' +
        i +
        '" class="' +
        (t === canal ? 'active' : '') +
        '">' +
        t +
        '</a>',
    )
    .join('')
  const privado =
    canal === 'Reunião'
      ? 'Pauta privada para copiar. Sem participantes automáticos.'
      : modelo
        ? 'API · ' + esc(modelo) + ' · Uso cobrado à parte. Sem acesso ao aplicativo.'
        : 'Sem conexão com o aplicativo. Você pode guardar e compartilhar um rascunho.'
  return (
    '<h1>Equipe</h1>' +
    seletor() +
    '<div class="tabs">' +
    salas +
    '</div><h2>' +
    papeis[canal] +
    '</h2><small>' +
    privado +
    '</small>' +
    pares(
      botao('contexto', 'Copiar contexto') +
        '<a class="btn" href="#decisoes/' +
        selecao +
        '">Decisões</a>',
    ) +
    escrever(canal, modelo) +
    registros
      .filter((r) => r.canal === canal)
      .reverse()
      .map(registro)
      .join('')
  )
}
function escrever(tipo, modelo) {
  return (
    '<textarea maxlength="10000" id="texto" aria-label="Texto" placeholder="Escreva aqui…"></textarea>' +
    pares(
      botao(
        'gravar:' + tipo,
        papeis[tipo] ? 'Guardar rascunho' : 'Registrar',
        modelo ? '' : 'primary',
      ) +
        (modelo ? botao('enviar:' + tipo, 'Enviar à API', 'primary') : '') +
        (papeis[tipo] ? botao('partilhar', 'Compartilhar…') : ''),
    ) +
    '<small>Registros desta central ficam fora do GitHub.</small>'
  )
}
function versoes() {
  return arquivos
    .map((a) =>
      linha(
        editor + '?central=' + selecao + '&versao=' + a.id,
        esc(a.nome),
        'Versão ' + a.id + ' · ' + data(a.quando.replace(' ', 'T') + 'Z'),
        '↗',
      ),
    )
    .join('')
}
function teste() {
  if (!p.jogo) return ''
  const versao = p.previa
    ? 'Estúdio Play · versão ' + p.previa.versao.slice(0, 7)
    : p.jogo.includes('raw.githack.com/')
      ? 'RawGitHack · versão ' + p.jogo.split('/')[5].slice(0, 7)
      : 'Estúdio Play · link do histórico'
  return (
    pares(externo(p.jogo, 'Jogar prévia', 'btn primary') + botao('link', 'Copiar link')) +
    '<small>' +
    esc(versao) +
    '</small>' +
    (p.pendente
      ? '<small>Há uma nova exportação sem confirmação no Estúdio Play. ' +
        externo(p.pendente, 'Testar no RawGitHack', 'link') +
        '</small>'
      : '')
  )
}
function projeto() {
  return (
    '<a class="link" href="#projetos">‹ Projetos</a>' +
    hero(p, true) +
    teste() +
    pares(
      (p.video ? botao('video', 'Ver em 3D') : '') +
        '<a class="btn" href="#arte/' +
        selecao +
        '">Artes</a><a class="btn" href="#oficina/' +
        selecao +
        '">Oficina</a>',
    ) +
    '<h2>Equipe</h2>' +
    pares(
      Object.keys(papeis)
        .map((t, i) => '<a class="btn" href="#equipe/' + selecao + '/' + i + '">' + t + '</a>')
        .join(''),
    ) +
    linha('#decisoes/' + selecao, 'Decisões', 'Memória deste projeto', '✓') +
    linha('#gestao/' + selecao, 'Financeiro', 'Registrar custos e receitas', 'R$') +
    '<h2>Versões e revisão</h2>' +
    p.associados
      .map((a) =>
        linha(git + '/pull/' + a.number, esc(a.title), 'Abrir proposta no GitHub', '#' + a.number),
      )
      .join('') +
    (p.editor
      ? linha(
          editor + '?central=' + selecao + '&pr=' + p.editor.number,
          'Revisar no editor',
          'Abrir projetos editáveis do PR #' + p.editor.number,
          '↗',
        )
      : '') +
    versoes() +
    resumo('Ficha do pedido', p.body) +
    '<h2>Histórico do GitHub</h2>' +
    [p, ...p.associados]
      .flatMap((i) => i.comments.map((c) => ({ ...c, n: i.number })))
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((c) =>
        resumo(
          '#' +
            c.n +
            ' · ' +
            c.login +
            ' · ' +
            data(c.date) +
            ' — ' +
            c.body.replace(/[#*@]/g, '').slice(0, 80),
          c.body,
        ),
      )
      .join('')
  )
}
function arte() {
  let html = '<h1>Arte</h1>' + seletor()
  if (!p) return html + vazio('Selecione um projeto para conferir as referências.')
  html += p.artes
    .slice()
    .reverse()
    .map(
      (lista, i) =>
        '<h2>' +
        (i ? 'Rodada anterior' : 'Última rodada') +
        '</h2><div class="gallery">' +
        lista
          .map(
            (c) =>
              '<button data-acao="foto:' +
              c +
              '">' +
              foto(c) +
              (c === p.escolha ? '✓ ' : '') +
              'Imagem ' +
              c.at(-5) +
              '</button>',
          )
          .join('') +
        '</div>',
    )
    .join('')
  return (
    html +
    '<h2>Preparar pedido</h2><small>O comando só é executado quando você o publica na issue. Gerar ou refazer imagens gasta créditos da OpenAI.</small>' +
    '<select id="operacao" aria-label="Operação de arte"><option value="">Gerar três propostas</option>' +
    (p.artes.at(-1) || [])
      .map(
        (c) => '<option value="' + c.at(-5) + '">Escolher ou refazer a opção ' + c.at(-5) + '</option>',
      )
      .join('') +
    '</select><textarea id="texto" aria-label="Mudança na arte" placeholder="Descreva a mudança. Para apenas escolher uma opção, deixe em branco."></textarea>' +
    '<div class="box" id="custo"></div>' +
    pares(
      (painel.escrita ? botao('solicitar', 'Confirmar no GitHub', 'primary') : '') +
        botao('comando', 'Copiar comando') +
        externo(git + '/issues/' + selecao + '#new_comment_field', 'Abrir issue'),
    )
  )
}
function comando() {
  const n = $('operacao').value
  const t = $('texto').value.trim()
  $('custo').textContent =
    n && !t
      ? 'Escolher a imagem ' + n + ' · Sem gasto de API'
      : n
        ? 'Refazer uma imagem · Usa crédito'
        : 'Gerar até três imagens · Usa crédito'
  return ['/arte', n, t].filter(Boolean).join(' ')
}
function acervo() {
  const fichas = painel.personagens || []
  if (!fichas.length) return ''
  const pasta = '/laboratorio/'
  const galeria = pasta + 'acervo.html'
  const cartoes = fichas.map((i) => {
    const url = i.id === 'pasqualin' ? pasta : galeria + '#' + encodeURIComponent(i.id)
    const k = i.quadro
    const recorte = Number.isInteger(k)
      ? ' style="width:300%;height:200%;left:-' + (k % 3) * 100 + '%;top:-' + Math.floor(k / 3) * 100 + '%"'
      : ''
    return (
      '<a href="' + url + '"><span><img loading="lazy" alt=""' + recorte + ' src="' +
      pasta + esc(i.imagem) + '"></span><strong>' + esc(i.nome) + '</strong><small>' + esc(i.tipo) +
      '</small></a>'
    )
  })
  return (
    '<section aria-label="Laboratório de Avatares 3D"><div class="acervo-titulo">' +
    '<h2>Personagens</h2><a href="' + pasta + 'editor.html">Editar</a><a href="' + galeria + '">Acervo (' + fichas.length + ') →</a></div>' +
    '<div class="acervo">' + cartoes.join('') + '</div></section>'
  )
}
function oficina() {
  return (
    '<h1>Oficina</h1>' +
    seletor() +
    acervo() +
    painel.ferramentas
      .map((f) => {
        let url = f.url
        if (f.id === 'laboratorio-avatares' && painel.personagens?.length) url = '/laboratorio/'
        else if (url === editor) url += '?central=' + selecao
        else if (url.startsWith('#')) url += '/' + selecao
        else if (!url.startsWith('https://')) return ''
        return linha(url, esc(f.nome), f.descricao, f.nome[0])
      })
      .join('') +
    (arquivos.length ? '<h2>Versões salvas</h2>' + versoes() : '')
  )
}
function gestao() {
  const itens = registros.filter((r) => r.valor)
  const saldo = itens.reduce((x, r) => x + (r.canal === 'Despesa' ? -r.valor : r.valor), 0)
  return (
    '<h1>Financeiro</h1>' +
    seletor() +
    '<div class="box"><small>Saldo dos lançamentos nesta seleção</small><h2>' +
    dinheiro(saldo) +
    '</h2></div>' +
    '<small>Valores registrados à mão. Não inclui faturas automáticas.</small>' +
    '<input id="valor" inputmode="decimal" placeholder="Valor em reais" aria-label="Valor em reais"><input id="texto" maxlength="120" placeholder="Descrição" aria-label="Descrição">' +
    pares(botao('gravar:Despesa', 'Despesa') + botao('gravar:Receita', 'Receita')) +
    itens.reverse().map(registro).join('')
  )
}
async function render() {
  const g = ++geracao
  view.inert = true
  const [rota, id, ia] = location.hash.slice(1).split('/')
  pagina = rota || 'hoje'
  if (id !== undefined) selecao = Number(id)
  p = projetos.find((i) => i.number === selecao)
  if (!p) selecao = 0
  canal = Object.keys(papeis)[Number(ia)] || 'Muse'
  const tela = await api('projeto/' + selecao)
  const ideias = pagina === 'ideias' ? await api('ideias') : []
  if (g !== geracao) return
  ;({ registros, arquivos } = tela)
  const aba =
    { projeto: 'projetos', arte: 'oficina', ideias: 'oficina', gestao: 'oficina', decisoes: 'equipe' }[
      pagina
    ] || pagina
  document
    .querySelectorAll('nav a')
    .forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + aba))
  if (pagina === 'projeto' && p) view.innerHTML = projeto()
  else if (pagina === 'equipe') view.innerHTML = conversa()
  else if (pagina === 'oficina') view.innerHTML = oficina()
  else if (pagina === 'arte') view.innerHTML = arte()
  else if (pagina === 'gestao') view.innerHTML = gestao()
  else if (['decisoes', 'ideias'].includes(pagina)) {
    const tipo = pagina === 'ideias' ? 'Ideia' : 'Decisão'
    view.innerHTML =
      '<h1>' +
      (tipo === 'Ideia' ? 'Banco de ideias' : 'Decisões') +
      '</h1>' +
      seletor() +
      escrever(tipo) +
      registros
        .filter((r) => r.canal === tipo)
        .reverse()
        .map(registro)
        .join('') +
      ideias.map((i) => resumo(i.nome, i.texto)).join('')
  } else view.innerHTML = lista(pagina !== 'projetos')
  if ($('escolha'))
    $('escolha').onchange = (e) => {
      location.hash = pagina + '/' + e.target.value + '/' + Object.keys(papeis).indexOf(canal)
    }
  if ($('custo')) {
    comando()
    $('operacao').onchange = comando
    $('texto').oninput = comando
  }
  view.inert = false
  window.scrollTo(0, 0)
}
async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto)
    abrir(vazio('Copiado.'))
  } catch {
    abrir('<textarea readonly>' + esc(texto) + '</textarea>')
    $('info').querySelector('textarea').select()
  }
}
function ficha() {
  const decisoes = registros.filter((r) => r.canal === 'Decisão').map((r) => r.texto)
  return [
    p ? p.title + ' · ' + git + '/issues/' + selecao : 'Estúdio Tales',
    p?.estado,
    p?.jogo,
    ...(p?.associados || []).map((pr) => git + '/pull/' + pr.number),
    ...decisoes,
  ]
    .filter(Boolean)
    .join('\n')
}
view.onclick = async (e) => {
  const b = e.target.closest('[data-acao]')
  if (!b) return
  const [acao, tipo] = b.dataset.acao.split(':')
  const texto = $('texto')?.value.trim()
  try {
    if (acao === 'video')
      abrir(
        '<video controls playsinline src="' +
          urlMaterial(p.video) +
          '"></video>' +
          externo(urlMaterial(p.video), 'Abrir vídeo', 'link'),
      )
    if (acao === 'foto') abrir(foto(tipo))
    if (acao === 'link' && p?.jogo) await copiar(p.jogo)
    if (acao === 'copiar') await copiar(registros.find((r) => r.id === Number(tipo)).texto)
    if (acao === 'contexto') await copiar(ficha())
    if (acao === 'comando' || acao === 'solicitar') {
      if (!$('operacao').value && /^[1-3](?:\s|$)/.test(texto))
        throw Error('Para escolher ou refazer uma opção, selecione o número no menu.')
      if (/@|^---/im.test(texto)) throw Error('Remova menções e separadores do pedido de arte.')
      const cmd = comando()
      if (acao === 'comando') return await copiar(cmd)
      if (
        !confirm(
          $('custo').textContent +
            '. Publicar o comando abaixo na issue #' +
            selecao +
            '? O texto ficará visível para quem tiver acesso ao repositório.\n\n' +
            cmd,
        )
      )
        return
      b.disabled = true
      const envio = { comando: cmd, atualizado: p.updated_at, arte: p.artes.at(-1)?.[0].split('/')[0] }
      if (b.dataset.chave !== JSON.stringify(envio)) {
        b.dataset.chave = JSON.stringify(envio)
        b.dataset.id = crypto.randomUUID()
      }
      await api('arte/' + selecao, { ...envio, pedido: b.dataset.id })
      abrir(vazio('Comando publicado. Aguarde a automação e atualize o painel.'))
    }
    if (['gravar', 'enviar', 'partilhar'].includes(acao)) {
      if (!texto) throw Error('Escreva um texto primeiro.')
      if (acao === 'partilhar') {
        if (
          !confirm(
            'Compartilhar o rascunho, os links e todas as decisões deste projeto com o aplicativo que você escolher?',
          )
        )
          return
        const conteudo = ficha() + '\n\n' + texto
        if (navigator.share) await navigator.share({ text: conteudo })
        else await copiar(conteudo)
        return
      }
      const item = { texto, canal: tipo, enviar: acao === 'enviar', modelo: painel.modelos[tipo] }
      const chave = JSON.stringify([selecao, item])
      if (b.dataset.chave !== chave) {
        b.dataset.chave = chave
        b.dataset.id = crypto.randomUUID()
      }
      item.pedido = b.dataset.id
      if ($('valor')) {
        const v = $('valor').value.trim().replace(',', '.')
        if (!/^\d{1,9}(\.\d{1,2})?$/.test(v) || !Number(v))
          throw Error('Informe um valor positivo em reais.')
        item.valor = Math.round(Number(v) * 100)
      }
      if (
        item.enviar &&
        !confirm(
          'Enviar à API de ' +
            item.modelo +
            ' com as últimas 12 mensagens deste canal e até 8 decisões do projeto? Pode haver cobrança.',
        )
      )
        return
      b.disabled = true
      const atual = geracao
      await api('projeto/' + selecao, item)
      if (atual === geracao) await render()
    }
  } catch (e) {
    if (e.name !== 'AbortError') erro(e)
  } finally {
    b.disabled = false
  }
}
$('modal').addEventListener('close', () => {
  $('info').replaceChildren()
})
window.addEventListener('hashchange', () => {
  $('modal').close()
  render().catch(erro)
})
async function iniciar() {
  $('refresh').disabled = true
  const [dados, catalogo] = await Promise.all([api('painel'), consultarPrevias().catch(() => null)])
  mostrarDados(dados, catalogo)
  $('refresh').disabled = false
  if (projetos.length) selecao = projetos[0].number
  await render()
}
iniciar().catch(() => {
  $('status').textContent = 'Central indisponível. Abra pelo servidor privado.'
})
