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
function abrir(){
  const id=seletor.value, i=dados[id]
  history.replaceState(null,'','#'+id)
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
