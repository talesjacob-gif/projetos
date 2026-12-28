import { criarPinguim } from './filhote.js'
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
let filhote
function abrir(){
  const i=catalogo.find(item=>'#'+item.id===location.hash)
  const pinguim=i?.id==='pinguim'
  if(!pinguim) filhote?.fechar()
  if(!i){ ficha.close(); return }
  ficha.classList.toggle('ampla',pinguim)
  ficha.setAttribute('aria-labelledby',pinguim?'tituloFilhote':'nome')
  el('filhote').hidden=!pinguim
  el('retrato').hidden=document.querySelector('.detalhes').hidden=pinguim
  if(!ficha.open) ficha.showModal()
  ficha.scrollTop=0
  if(pinguim){
    filhote??=criarPinguim()
    filhote.abrir()
    return
  }
  el('nome').textContent=i.nome
  el('jogo').textContent=i.tipo+' · '+i.origem
  el('arte').replaceChildren(imagem(i))
  el('descricaoFicha').textContent=i.legenda
  el('editarFicha').href='editor.html#'+i.id
  el('fonte').href=origem(i.fonte)
  const pasqualin=i.id==='pasqualin'
  const botao=el('abrir')
  botao.href=pasqualin?'./index.html':i.imagem
  botao.textContent=pasqualin?'Abrir em 3D':Number.isInteger(i.quadro)?'Ver atlas':'Abrir imagem'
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
