// Prova que cada decisão muda o que dá para jogar. Um jogador automático tenta todos os momentos de pulo.
import assert from 'node:assert'
import { PADRAO, SAIDAS, LIMITES, criar, passo, pular, respostas } from '../src/trecho.js'
const clonar = (j) => ({ ...j, eventos: [], v: j.v, m: j.m })
// Busca em largura: a cada 0,1 s, pular ou não. Volta ao começo não conta como caminho.
function explorar(v) {
  let fila = [criar(v)], chega = false, chegaEstrela = false, choque = false
  const vistos = new Set()
  for (let k = 0; k < 170 && fila.length; k++) {
    const nova = []
    for (const j of fila) for (const p of j.chao ? [0, 1] : [0]) {
      const c = clonar(j)
      if (p) pular(c)
      for (let i = 0; i < 6; i++) passo(c, 1 / 60)
      if (c.choques) choque = true
      if (c.quedas || c.choques) continue
      if (c.fim) { chega = true; chegaEstrela ||= c.estrela; continue }
      const id = [Math.round(c.x * 12), Math.round(c.y * 12), Math.round(c.vy * 3), c.estrela].join()
      if (!vistos.has(id)) { vistos.add(id); nova.push(c) }
    }
    fila = nova
  }
  return { chega, chegaEstrela, choque }
}
const junta = (s, val) => respostas(s, { ...PADRAO, [s]: val }).reduce((v, r) => ({ ...v, ...r.muda }), { ...PADRAO, [s]: val })
const casos = {
  original: PADRAO,
  'só o pulo maior': { ...PADRAO, pulo: SAIDAS.pulo.sugerido },
  'pulo + respostas dos setores': junta('pulo', SAIDAS.pulo.sugerido),
  'só a plataforma': { ...PADRAO, plataforma: SAIDAS.plataforma.sugerido },
  'plataforma alta com degrau': { ...PADRAO, degrau: true },
}
const r = Object.fromEntries(Object.entries(casos).map(([k, v]) => [k, explorar(v)]))
console.table(r)
assert(!r.original.chega, 'o original deveria ser impossível')
assert(r['pulo + respostas dos setores'].chega && r['pulo + respostas dos setores'].chegaEstrela && !r['pulo + respostas dos setores'].choque)
assert(r['só o pulo maior'].choque, 'sem Cenários responder, o teto atrapalha')
assert(r['só a plataforma'].chega && !r['só a plataforma'].chegaEstrela)
assert(r['plataforma alta com degrau'].chega && !r['plataforma alta com degrau'].chegaEstrela)
assert(!explorar(junta('pulo', LIMITES.pulo[1])).choque, 'o teto acompanha o pulo máximo')
console.log('Cada decisão tem consequência própria.')
