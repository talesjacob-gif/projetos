import { origem } from './projeto.js'

const el = id => document.getElementById(id)
const criar = (tag, texto, classe) => {
  const item = document.createElement(tag)
  if(texto) item.textContent = texto
  if(classe) item.className = classe
  return item
}
const filtrar = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
const ficha = el('ficha')
let catalogo = []
function imagem(i){
  const img = criar('img')
  img.alt = ''
  img.loading = 'lazy'
  img.src = i.imagem
  // Os dois atlas de Dedo de Mago têm três colunas e duas linhas.
  if(Number.isInteger(i.quadro)){
    Object.assign(img.style,{
      width:'300%',height:'200%',
      left:-(i.quadro%3)*100+'%',top:-Math.floor(i.quadro/3)*100+'%'
    })
  }
  return img
}
function mostrar(){
  const consulta = filtrar(el('busca').value)
  const tipo = el('tipo').value
  const encontrados = catalogo.filter(i => (!tipo || i.tipo === tipo) &&
    filtrar(i.nome+' '+i.origem+' '+i.legenda).includes(consulta))
  el('quantidade').textContent = encontrados.length ?
    encontrados.length+' de '+catalogo.length+' fichas do Estúdio' : 'Nenhuma ficha encontrada. Tente outro nome ou tipo.'
  el('grade').replaceChildren(...encontrados.map(i => {
    const botao = criar('button',null,'cartao')
    const capa = criar('span',null,'quadro')
    capa.append(imagem(i), criar('b',i.tipo,i.tipo === '3D' ? 'modelo' : ''))
    botao.append(capa,criar('strong',i.nome),criar('small',i.origem))
    botao.onclick = () => {
      history.pushState({ficha:true},'', '#'+i.id)
      abrir()
    }
    return botao
  }))
}
let iniciar, desenhar, quadro, inicio, tempo, pausado, gesto, x=0, y=0
const tela = el('animacao')
function atualizar(){
  if(!desenhar || !ficha.open || tela.hidden) return
  tempo = (performance.now()-inicio)/1000
  desenhar(gesto,tempo,x*.32,x,y)
  if(!pausado) quadro = requestAnimationFrame(atualizar)
}
function animar(nome, parar=false){
  cancelAnimationFrame(quadro)
  if(gesto!==nome) tempo=0
  gesto=nome
  pausado=parar
  inicio=performance.now()-tempo*1000
  el('pausa').textContent = parar ? 'Continuar' : 'Pausar'
  document.querySelectorAll('[data-gesto]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gesto===nome))
  atualizar()
}
document.querySelectorAll('[data-gesto]').forEach(b=>b.onclick=()=>{tempo=0; animar(b.dataset.gesto)})
el('pausa').onclick = () => animar(gesto,!pausado)
tela.onpointermove = e=>{
  const r=tela.getBoundingClientRect()
  x=2*(e.clientX-r.left)/r.width-1
  y=2*(e.clientY-r.top)/r.height-1
}
tela.onpointerleave=()=>{ x=y=0 }
async function abrir(){
  cancelAnimationFrame(quadro)
  const i=catalogo.find(item=>'#'+item.id===location.hash)
  if(!i){ ficha.close(); return }
  el('nome').textContent=i.nome
  el('jogo').textContent=i.tipo+' · '+i.origem
  el('arte').replaceChildren(imagem(i))
  el('arte').hidden=false
  el('descricaoFicha').textContent=i.legenda
  el('fonte').href=origem(i.fonte)
  const pasqualin=i.id==='pasqualin', pinguim=i.id==='pinguim'
  const botao=el('abrir')
  botao.href=pasqualin?'./index.html':pinguim?'acervo/pinguim.glb':i.imagem
  botao.textContent=pasqualin?'Abrir em 3D':pinguim?'Baixar GLB':Number.isInteger(i.quadro)?'Ver atlas':'Abrir imagem'
  botao.toggleAttribute('download',pinguim)
  tela.hidden=el('clipes').hidden=true
  if(!ficha.open) ficha.showModal()
  ficha.scrollTop=0
  if(!pinguim) return
  try {
    iniciar??=import('./pinguim.js').then(m=>m.carregar3D(tela))
    desenhar=await iniciar
    if(location.hash!=='#pinguim' || !ficha.open) return
    tela.hidden=el('clipes').hidden=false
    el('arte').hidden=true
    tempo=x=y=0
    animar('olhar',matchMedia('(prefers-reduced-motion: reduce)').matches)
  }catch{
    iniciar=undefined
    tela.hidden=el('clipes').hidden=true
    el('arte').hidden=false
    if(location.hash==='#pinguim') el('descricaoFicha').textContent='A vista 3D não carregou. A imagem e o arquivo GLB continuam disponíveis.'
  }
}
function fechar(){
  if(history.state?.ficha) history.back()
  else { history.replaceState(null,'',location.pathname+location.search); abrir() }
}
el('fechar').onclick=fechar
ficha.oncancel=e=>{e.preventDefault(); fechar()}
ficha.onclick=e=>{if(e.target===ficha) fechar()}
window.addEventListener('hashchange',abrir)
el('busca').oninput=mostrar
el('tipo').onchange=mostrar
async function carregar(){
  const dados=await fetch('catalogo.json')
  if(!dados.ok) throw Error('Catálogo indisponível')
  catalogo=await dados.json()
  for(const tipo of new Set(catalogo.map(i=>i.tipo))) el('tipo').append(new Option(tipo,tipo))
  mostrar()
  abrir()
  if(location.hash==='#biblioteca') el('biblioteca').scrollIntoView()
}
carregar().catch(()=>{el('quantidade').textContent='Não foi possível abrir o acervo. Recarregue a página.'})
