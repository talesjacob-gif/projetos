// Painel: todos os projetos, na versão mais recente, por categoria ou por setor.
import { SETORES, ORDEM, GRUPOS, grupoDe } from './setores.js'
import { usa, motivo } from './estado.js'
import { ESTADOS } from './material.js'
import { esc, ic, plural, quando } from './texto.js'

// Do que mais pede atenção ao que menos pede. Decide a cor da categoria e a ordem das listas.
const PESO = ['revisar', 'falta', 'mudou', 'ok', 'ficha', 'junto', 'nao']
const TITULO = { revisar: 'Precisam revisar', mudou: 'Mudaram', falta: 'Falta material', ficha: 'Só na ficha', ok: 'Em dia', junto: 'Sem arquivo à parte', nao: 'Não se aplica' }
export const valido = (q) => q === 'geral' || q in GRUPOS || q in SETORES

export function painel(q, { projetos, estado, pendentes, porque, mini, nomeVersao, lido, largo }) {
  const v = (p) => p.versoes[0], ver = (p, s) => estado(p, v(p), s)
  const revisar = (p, ss = ORDEM) => ss.filter((s) => ver(p, s) === 'revisar').length
  const grupo = q === 'geral' ? null : q in GRUPOS ? q : grupoDe(q), setor = q in SETORES ? q : null
  const fichas = `<nav class="filtros" aria-label="Categorias">${[['geral', 'Tudo', null], ...Object.entries(GRUPOS).map(([k, g]) => [k, g.nome, g])].map(([k, n, g]) => {
    const r = g ? projetos.reduce((t, p) => t + revisar(p, g.setores), 0) : 0
    return `<button class="filtro" data-painel="${k}" ${(grupo || 'geral') === k ? 'aria-current="true"' : ''} ${g ? `style="--g:${g.cor}"` : ''}>${g ? '<i></i>' : ''}${n}${r ? `<em aria-label="${plural(r, 'revisão pendente', 'revisões pendentes')}">${r}</em>` : ''}</button>`
  }).join('')}</nav>${grupo ? `<nav class="filtros sub" aria-label="Setores de ${GRUPOS[grupo].nome}" style="--g:${GRUPOS[grupo].cor}"><button class="filtro" data-painel="${grupo}" ${setor ? '' : 'aria-current="true"'}>Todos</button>${GRUPOS[grupo].setores.map((s) => `<button class="filtro" data-painel="${s}" ${setor === s ? 'aria-current="true"' : ''}>${SETORES[s].curto || SETORES[s].nome}</button>`).join('')}</nav>` : ''}`
  const pend = projetos.filter((p) => revisar(p, setor ? [setor] : grupo ? GRUPOS[grupo].setores : ORDEM)).length
  const cab = `<h1>${setor ? SETORES[setor].nome : grupo ? GRUPOS[grupo].nome : 'Todos os projetos'}</h1><p class="sub">${pend ? `<b>${plural(pend, 'projeto precisa', 'projetos precisam')} de revisão</b>` : 'Nenhuma revisão pendente'}${setor ? ` em ${SETORES[setor].nome}` : grupo ? ` em ${GRUPOS[grupo].nome}` : ''}. Lido do GitHub ${quando(lido)}.</p>`
  return `<section class="resumo">${cab}${fichas}${setor ? porSetor(setor) : tabela()}</section>`

  function porSetor(s) {
    const L = Object.fromEntries(PESO.map((e) => [e, projetos.filter((p) => ver(p, s) === e)]))
    const detalhe = (p, e) => {
      const x = v(p), n = x.setores[s].length, m = x.mudou[s].length
      return e === 'revisar' ? porque(pendentes(p, x, s)).join(' · ') : e === 'mudou' ? plural(m, 'arquivo mudou', 'arquivos mudaram') : e === 'ok' ? plural(n, 'arquivo', 'arquivos') : e === 'nao' ? motivo(p, s) : e === 'ficha' ? 'Descrito na ficha, ainda sem arquivo' : e === 'junto' ? 'Pode estar dentro do código' : 'Ainda não começou'
    }
    const linhas = (e) => `<ul class="linhas">${L[e].map((p) => `<li><button data-abre="${p.id}/${s}">${mini(p, 'quad')}<span class="tx"><b>${esc(p.nome)}</b><small>${esc(detalhe(p, e))}</small><small>${esc(nomeVersao(p, v(p)))}</small></span></button></li>`).join('')}</ul>`
    return PESO.filter((e) => L[e].length).map((e) => {
      const t = `<span class="selo ${e}">${ic(ESTADOS[e][0])}</span>${TITULO[e]} <span class="sub">${L[e].length}</span>`
      return ['junto', 'nao'].includes(e) ? `<details class="bloco"><summary>${t}${ic('baixo')}</summary>${linhas(e)}</details>` : `<div class="bloco"><h2>${t}</h2>${linhas(e)}</div>`
    }).join('')
  }

  function tabela() {
    // No celular, a visão geral mostra as 4 categorias. Em tela larga, já abre os 11 setores.
    const porGrupo = !grupo && !largo
    const cols = porGrupo ? Object.entries(GRUPOS).map(([k, g]) => ({ k, nome: g.curto, setores: g.setores, cor: g.cor }))
      : (grupo ? GRUPOS[grupo].setores : Object.values(GRUPOS).flatMap((g) => g.setores)).map((s) => ({ k: s, nome: SETORES[s].curto || SETORES[s].nome, setores: [s], cor: GRUPOS[grupoDe(s)].cor }))
    const L = projetos.map((p, i) => ({ p, i, r: revisar(p, cols.flatMap((c) => c.setores)) })).sort((a, b) => b.r - a.r || a.i - b.i)
    const cel = (p, c) => {
      const es = c.setores.map((s) => [s, ver(p, s)]).sort((a, b) => PESO.indexOf(a[1]) - PESO.indexOf(b[1])), [s, e] = es[0], n = es.filter((x) => x[1] === 'revisar').length
      return `<td><button class="selo ${e}" data-abre="${p.id}/${s}" aria-label="${esc(p.nome)}, ${c.nome}: ${ESTADOS[e][1]}${n > 1 ? `, ${n} setores` : ''}">${n > 1 ? n : ic(ESTADOS[e][0])}</button></td>`
    }
    const vistos = new Set(projetos.flatMap((p) => cols.flatMap((c) => c.setores.map((s) => ver(p, s)))))
    return `<div class="rolo"><table class="mapa ${porGrupo || grupo ? '' : 'largo'}"><thead>${!grupo && largo ? `<tr class="faixas"><td></td>${Object.entries(GRUPOS).map(([k, g]) => `<th colspan="${g.setores.length}" style="--g:${g.cor}"><button data-painel="${k}">${g.nome}</button></th>`).join('')}</tr>` : ''}<tr><td></td>${cols.map((c) => `<th style="--g:${c.cor}"><button data-painel="${c.k}">${c.nome}</button></th>`).join('')}</tr></thead>
    <tbody>${L.map(({ p }) => `<tr><th scope="row"><button data-projeto="${p.id}"><b>${esc(p.nome)}</b><small>${p.fase}${p.prs[0] ? ' · PR ' + p.prs[0].pr : ''}</small></button></th>${cols.map((c) => cel(p, c)).join('')}</tr>`).join('')}</tbody></table></div>
    <h2 style="margin-top:22px">O que significa</h2><ul class="legenda">${PESO.filter((e) => vistos.has(e)).map((e) => `<li><span class="selo ${e}">${ic(ESTADOS[e][0])}</span><span><b>${ESTADOS[e][1]}</b><small>${EXPLICA[e]}</small></span></li>`).join('')}</ul>${porGrupo ? '<p class="sub">Cada categoria mostra a situação do setor que mais pede atenção. O número diz quantos setores precisam revisar.</p>' : ''}`
  }
}
const EXPLICA = {
  revisar: 'Outro setor mudou algo que este usa, e ele não mudou junto.', falta: 'O projeto usa este setor, mas ainda não há arquivo.', mudou: 'Tem mudança na versão em trabalho.',
  ficha: 'Está descrito no pedido, sem arquivo próprio.', ok: 'Tem material e nada pendente.', junto: 'Já publicado. O conteúdo pode estar dentro do código.', nao: 'O projeto não usa este setor. Não conta como pendência.',
}
