import { traduzir, equipamentos } from './clipes.js'

const el=id=>document.getElementById(id)
const criar=(tipo,nome='',classe='')=>Object.assign(document.createElement(tipo),{textContent:nome,className:classe})
const limpar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const rotulo=(q,item)=>q+' '+item+(q===1?'':'s')
const fmt=t=>t.toFixed(1).replace('.',',')
const pacote=el('pacote'), grupo=el('grupo'),busca=el('busca'),animados=el('animados')
const lista=el('vitrine'),ficha=el('ficha3d'),canvas=el('palco')
const reduzir=matchMedia('(prefers-reduced-motion: reduce)')
const porPagina=24
let bancos, todos, selecionados=[], indice=0, pagina=0, somente=false, emLista=false
let pedido, geracao=0, palco, atual, animacoes=[], clipe, quadro, anterior=0, tempo=0, tocar=false
const previa=i=>'colecoes/'+i.col+'/previas/'+i.id+'.webp'
const cor=(no,id)=>no.dataset.cor=id
function endereco(){
  const q=new URLSearchParams()
  if(busca.value)q.set('busca',busca.value)
  if(somente)q.set('animados','1')
  if(grupo.value)q.set('tipo',grupo.value)
  if(pagina)q.set('pagina',pagina+1)
  return '#'+(pacote.value||'todos')+(q.size?'?'+q:'')
}
function categorias(tipo=''){
  grupo.replaceChildren(new Option('Categoria',''))
  const tipos=new Set(todos.filter(i=>!pacote.value||i.col===pacote.value).map(i=>i.tipo))
  for(const nome of [...tipos].sort((a,b)=>a.localeCompare(b,'pt-BR')))grupo.add(new Option(nome,nome))
  if(tipos.has(tipo))grupo.value=tipo
}
function cartao(item,titulo,sub,link,capa){
  const a=criar('a','','tile')
  a.href=link
  const imagem=new Image()
  imagem.loading=capa?'eager':'lazy'
  imagem.alt=''
  imagem.src=previa(item)
  const foto=criar('div','','foto3d')
  cor(foto,item.col)
  foto.append(imagem)
  if(capa || item.clipes) foto.append(criar('b',capa?'→':item.clipes))
  a.append(foto,criar('strong',titulo),criar('small',sub))
  if(!capa)a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    history.pushState({detalhe:true},'',link)
    abrir(item)
  }
  return a
}
function filtrar(atualizar=true,direto=false){
  const termos=limpar(busca.value).split(' ')
  emLista=Boolean(pacote.value||grupo.value||somente||busca.value.trim()||location.hash.startsWith('#todos'))
  selecionados=todos.filter(i=>(!pacote.value||i.col===pacote.value)&&(!grupo.value||i.tipo===grupo.value)&&
    (!somente||i.clipes)&&termos.every(t=>i.chave.includes(t)))
  const n=selecionados.length, total=Math.ceil(n/porPagina)
  pagina=Math.max(0,Math.min(pagina,total-1))
  if(atualizar)history.replaceState(null,'',emLista?endereco():location.pathname)
  animados.setAttribute('aria-pressed',String(somente))
  el('nome').textContent=emLista?(bancos[pacote.value]?.nome||'Todos os modelos'):'Coleções'
  el('trilha').textContent=emLista?'›  Modelos':''
  const comClipe=selecionados.filter(i=>i.clipes).length
  el('resumo').textContent=rotulo(n,'modelo')+(comClipe?' · '+comClipe+' com animação':'')
  el('filtro').hidden=!emLista
  el('todos').hidden=emLista
  el('vazio').hidden=n!==0
  el('paginas').hidden=!emLista||total<=1
  el('pagina').textContent=(pagina+1)+' de '+total
  el('anterior').disabled=!pagina
  el('proxima').disabled=pagina+1>=total
  lista.classList.toggle('capas',!emLista)
  if(direto){
    // Um link direto precisa só da imagem e do GLB escolhidos.
    lista.replaceChildren()
  }else if(emLista){
    lista.replaceChildren(...selecionados.slice(pagina*porPagina,(pagina+1)*porPagina).map(i=>
      cartao(i,i.nome,pacote.value?i.tipo:bancos[i.col].nome,'#'+i.col+'/'+i.id,false)))
  }else{
    lista.replaceChildren(...Object.entries(bancos).map(([id,b])=>cartao(b.itens[0],b.nome,rotulo(b.itens.length,'modelo'),'#'+id,true)))
  }
}
function ir(passos){
  pagina+=passos
  filtrar()
  window.scrollTo(0,0)
}
function girarTempo(){
  if(!clipe)return
  el('instante').value=tempo
  el('relogio').textContent=fmt(tempo)+' / '+fmt(clipe.duration)+' s'
  palco.desenhar(tempo)
}
function quadroSeguinte(agora){
  if(!tocar)return
  if(anterior)tempo=(tempo+(agora-anterior)*.001*Number(el('velocidade').value))%clipe.duration
  anterior=agora
  girarTempo()
  quadro=requestAnimationFrame(quadroSeguinte)
}
function reproduzir(ativo){
  cancelAnimationFrame(quadro)
  tocar=Boolean(ativo&&clipe&&!document.hidden)
  anterior=0
  el('reproduzir').setAttribute('aria-label',tocar?'Pausar':'Reproduzir')
  el('simbolo').setAttribute('d',tocar?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4l13 8L6 20z')
  if(tocar)quadro=requestAnimationFrame(quadroSeguinte)
}
function escolher(nome,primeiro=false){
  clipe=animacoes.find(a=>a.name===nome)
  if(!clipe)return
  if(!primeiro)palco.clipe(clipe)
  tempo=0
  el('clipe').value=clipe.name
  el('instante').max=clipe.duration
  for(const b of el('atalhos').children)b.setAttribute('aria-pressed',String(b.dataset.id===nome))
  history.replaceState(history.state,'','#'+atual.col+'/'+atual.id+'/'+encodeURIComponent(nome))
  girarTempo()
  reproduzir(!reduzir.matches)
}
function controles(roupas){
  el('movimento').hidden=!animacoes.length
  el('semClipe').hidden=Boolean(animacoes.length)
  el('clipe').replaceChildren(...animacoes.map(a=>new Option(traduzir(a.name),a.name)))
  el('contagem').textContent=rotulo(animacoes.length,'clipe')
  el('atalhos').replaceChildren()
  for(const id of ['Idle','Walking_A','Running_A','Cheer']){
    if(!animacoes.some(a=>a.name===id))continue
    const b=criar('button',traduzir(id).replace(' · A',''))
    b.dataset.id=id
    b.onclick=()=>escolher(id)
    el('atalhos').append(b)
  }
  el('atalhos').hidden=!el('atalhos').childElementCount
  el('equipar').hidden=!roupas.length
  el('equipar').open=false
  el('equipamentos').replaceChildren(...roupas.map(({nome,ativo})=>{
    const label=criar('label'),input=criar('input')
    input.type='checkbox'
    input.checked=ativo
    input.onchange=()=>{palco.acessorio(nome,input.checked);palco.desenhar()}
    label.append(input,equipamentos[nome]||traduzir(nome))
    return label
  }))
}
function redimensionar(){
  if(!ficha.open||!palco)return
  const fator=Math.min(devicePixelRatio,2)
  palco.tamanho(Math.round(canvas.clientWidth*fator),Math.round(canvas.clientHeight*fator))
}
function descarregar(){
  geracao++
  reproduzir(false)
  pedido?.abort()
  palco?.liberar()
  clipe=null
  animacoes=[]
  dedos.clear()
}
async function abrir(i,nome=''){
  descarregar()
  const token=geracao
  atual=i
  indice=selecionados.indexOf(i)
  const b=bancos[i.col],pasta='colecoes/'+i.col+'/',url=pasta+i.id+'.glb'
  el('origem').textContent=b.nome+' · '+i.tipo
  el('item').textContent=i.nome
  el('especie').textContent=i.especie||''
  el('autor').textContent=b.autor
  el('autor').href=b.origem
  el('licenca').href=pasta+'LICENSE.txt'
  el('antes').disabled=indice<=0
  el('depois').disabled=indice>=selecionados.length-1
  el('posicao').textContent=(indice+1)+' de '+selecionados.length
  el('baixar').href=url
  el('baixar').textContent='Baixar GLB · '+(i.kb>=1024?fmt(i.kb/1024)+' MB':i.kb+' KB')
  el('estatico').hidden=i.col!=='fauna'
  el('estatico').href=pasta+'estaticos/'+i.id+'.glb'
  el('movimento').hidden=el('semClipe').hidden=el('camera').hidden=true
  el('estado').textContent='Abrindo em 3D…'
  el('estado').hidden=el('poster').hidden=false
  el('poster').src=previa(i)
  cor(el('fundo'),i.col)
  if(!ficha.open)ficha.showModal()
  ficha.scrollTop=0
  pedido=new AbortController()
  try{
    const {criarPalco,carregarModelo,acaoInicial}=await import('./palco.js')
    if(token!==geracao)return
    palco??=criarPalco(canvas)
    const glb=await carregarModelo(url,pedido.signal)
    if(token!==geracao)return
    const acao=acaoInicial(glb,nome)
    animacoes=glb.animations
    const roupas=palco.montar(glb,i.col,i.id,acao)
    redimensionar()
    controles(roupas)
    if(acao)escolher(acao.name,true)
    el('estado').hidden=el('poster').hidden=true
    el('camera').hidden=false
  }catch(e){
    if(token!==geracao)return
    el('estado').textContent='3D indisponível. Baixe o GLB ou tente abrir de novo.'
    console.error(e)
  }
}

function trocar(delta){
  const item=selecionados[indice+delta]
  if(!item)return
  history.replaceState(history.state,'','#'+item.col+'/'+item.id)
  abrir(item)
}
function voltar(){
  if(history.state?.detalhe)history.back()
  else location.hash=atual.col
}
function navegar(){
  const [caminho,consulta]=location.hash.slice(1).split('?')
  const [nome,id,acao]=caminho.split('/')
  const col=Object.hasOwn(bancos,nome)?nome:''
  const i=col&&bancos[col].itens.find(x=>x.id===id)
  if(i){
    if(!history.state?.detalhe||!selecionados.includes(i)){
      pacote.value=col;busca.value='';somente=false;categorias()
      pagina=Math.floor(bancos[col].itens.indexOf(i)/porPagina)
      filtrar(false,true)
    }
    let clip=''
    try{clip=decodeURIComponent(acao||'')}catch{}
    abrir(i,clip)
    return
  }
  const retornando=ficha.open
  if(retornando){descarregar();ficha.close()}
  const q=new URLSearchParams(consulta)
  pacote.value=col
  busca.value=q.get('busca')||''
  somente=q.has('animados')
  categorias(q.get('tipo')||'')
  pagina=parseInt(q.get('pagina'),10)-1||0
  filtrar(false)
  if(!retornando)window.scrollTo(0,0)
}

const dedos=new Map()
const distancia=()=>{const [a,b]=dedos.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{
  if(dedos.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  dedos.set(e.pointerId,e)
}
canvas.onpointermove=e=>{
  const antes=dedos.get(e.pointerId)
  if(!antes||!palco||el('camera').hidden)return
  const d=dedos.size===2?distancia():0
  dedos.set(e.pointerId,e)
  if(d)palco.ampliar(distancia()/d)
  else palco.girar((antes.clientX-e.clientX)*5/canvas.clientWidth,(e.clientY-antes.clientY)*4/canvas.clientHeight)
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>dedos.delete(e.pointerId)
canvas.onkeydown=e=>{
  const movimento={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key]
  if(movimento&&palco){e.preventDefault();palco.girar(...movimento)}
}
el('maisZoom').onclick=()=>palco.ampliar(1.25)
el('menosZoom').onclick=()=>palco.ampliar(.8)
el('enquadrar').onclick=()=>{palco.reiniciar();palco.desenhar()}
el('clipe').onchange=e=>escolher(e.target.value)
el('reproduzir').onclick=()=>reproduzir(!tocar)
el('instante').oninput=e=>{reproduzir(false);tempo=Number(e.target.value);girarTempo()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)reproduzir(false)})
reduzir.onchange=()=>reproduzir(false)
new ResizeObserver(redimensionar).observe(canvas)
el('antes').onclick=()=>trocar(-1)
el('depois').onclick=()=>trocar(1)
el('voltar').onclick=voltar
ficha.oncancel=e=>{e.preventDefault();voltar()}
el('anterior').onclick=()=>ir(-1)
el('proxima').onclick=()=>ir(1)
function atualizar(){pagina=0;filtrar()}
busca.oninput=atualizar
grupo.onchange=atualizar
pacote.onchange=()=>{categorias();atualizar()}
animados.onclick=()=>{somente=!somente;atualizar()}
el('limpar').onclick=()=>{somente=false;busca.value='';grupo.value='';atualizar()}

try{
  bancos=await (await fetch('colecoes/catalogo.json')).json()
  todos=Object.entries(bancos).flatMap(([col,b])=>{
    pacote.add(new Option(b.nome,col))
    for(const i of b.itens){
      i.col=col
      i.chave=limpar([i.nome,i.id,i.tipo,i.especie,i.gesto,b.nome].join(' '))
    }
    return b.itens
  })
  window.addEventListener('hashchange',navegar)
  navegar()
}catch(e){
  el('resumo').textContent='Falha ao carregar as coleções. Reabra esta página.'
  console.error(e)
}
