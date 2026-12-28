import { guia, jogo } from './projeto.js'

const el=id=>document.getElementById(id)
const seletor=el('escolha')
const dados=await (await fetch('personagens.json')).json()
const catalogo=await (await fetch('catalogo.json')).json()
for(const i of catalogo)if(dados[i.id])seletor.add(new Option(i.nome,i.id))
el('guia').href=guia
el('jogo').href=jogo
const vistas=['Frente','45°','90°','135°','Costas','225°','270°','315°']
let indice=0
function escolher(n){
  indice=(n+8)%8
  el('grande').src='qualidade/'+seletor.value+'-'+(indice*45)+'.webp'
  el('grande').alt=vistas[indice]
  Array.from(el('vistas').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===indice)))
}
const imagensJogo = {
  referencia: 'Retrato do visor 3D. Compare a abertura dos olhos, o relevo das escamas e a luz sobre o focinho.',
  antes: 'Primeira versão da fase. O olhar já seguia a mosca e a pele tinha menos relevo.',
  fase: 'A fase começa com o olhar desconfiado da V9.1. Os olhos seguem a mosquinha durante a partida.',
}
function exibirCaptura(chave){
  for(const b of el('versoesJogo').children)b.setAttribute('aria-pressed',String(b.dataset.captura===chave))
  for(const img of el('prova').children)img.hidden=img.dataset.captura!==chave
  el('descricaoJogo').textContent=imagensJogo[chave]
}
function prepararJogo(perfil){
  el('modoVista').hidden=!perfil
  el('prova').replaceChildren()
  if(!perfil)return
  el('abrirFase').href=jogo
  el('abrirFase').textContent='Jogar '+perfil.nome
  for(const b of el('versoesJogo').children){
    const chave=b.dataset.captura
    b.hidden=!perfil[chave]
    if(b.hidden)continue
    const imagem=new Image()
    imagem.alt=b.textContent+' · '+perfil.nome
    imagem.dataset.captura=chave
    imagem.src=perfil[chave]
    const corte=chave==='fase'?perfil.recorte:chave==='antes'?perfil.recorteAnterior:null
    if(corte){
      const [x,y,w]=corte
      imagem.style.width=perfil.viewport[0]/w*100+'%'
      imagem.style.left=-x/w*100+'%'
      imagem.style.top=-y/w*100+'%'
    }
    el('prova').append(imagem)
    b.onclick=()=>exibirCaptura(chave)
  }
  exibirCaptura('fase')
}
function modo(mostrarJogo){
  el('painelGiro').hidden=mostrarJogo
  el('painelJogo').hidden=!mostrarJogo
  for(const b of el('modoVista').children)b.setAttribute('aria-pressed',String(!el(b.getAttribute('aria-controls')).hidden))
  history.replaceState(null,'',location.pathname+(mostrarJogo?'?modo=jogo':'')+'#'+seletor.value)
}
for(const b of el('modoVista').children)b.onclick=()=>modo(b.getAttribute('aria-controls')==='painelJogo')
function abrir(){
  const id=seletor.value, i=dados[id]
  prepararJogo(i.jogo)
  modo(Boolean(i.jogo && new URLSearchParams(location.search).get('modo')==='jogo'))
  el('versao').textContent=i.versao+' · '+i.estado+' · 8 ângulos'
  el('abrir').href=i.visor
  el('editar').href='editor.html#'+id
  el('jogo').hidden=id!=='pasqualin'
  el('dna').textContent=i.dna
  el('anatomia').textContent=i.anatomia
  el('vistas').replaceChildren(...vistas.map((nome,n)=>{
    const b=document.createElement('button'), img=new Image()
    img.src='qualidade/'+id+'-'+n*45+'.webp'
    img.alt=''
    b.append(img,nome)
    b.onclick=()=>escolher(n)
    return b
  }))
  el('imagens').replaceChildren()
  for(const [k,titulo] of [['arte','Arte original'],['argila','Argila'],['anterior','Anterior'],['render',id==='pasqualin'?'Blender':'Pose E']]){
    if(!i[k])continue
    const a=document.createElement('a'),img=new Image()
    a.href=img.src=i[k]
    img.alt=''
    a.append(img,titulo)
    el('imagens').append(a)
  }
  el('nota').textContent='O teste compara as novas capturas com estas oito vistas. Avalie a expressão e a anatomia com a arte original antes de aprovar uma mudança.'
  escolher(0)
}
el('voltar').onclick=()=>escolher(indice-1)
el('avancar').onclick=()=>escolher(indice+1)
seletor.onchange=abrir
if(Object.hasOwn(dados,location.hash.slice(1)))seletor.value=location.hash.slice(1)
abrir()
