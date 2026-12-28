import { guia, jogo, origem } from './projeto.js'

const el = id => document.getElementById(id)
const tela = el('retrato'), ctx = tela.getContext('2d')
const ajustes = {
  escala: ['Tamanho', 30, 230, 100],
  brilho: ['Luz', 50, 150, 100],
  saturacao: ['Saturação', 0, 180, 100],
  angulo: ['Inclinação', -180, 180, 0],
}
const marcos = [
  'Referências e identidade definidas',
  'Silhueta em argila nos oito ângulos',
  'Expressões e anatomia revisadas',
  'Materiais e luz conferidos com a arte',
  'Visor, jogo e celular físico validados',
  'Materiais, luz, reflexos e expressão iguais no visor e no jogo exportado',
]
const campos = ['nome', 'dna', 'anatomia', 'decisao']
const padrao = {escala:100, brilho:100, saturacao:100, angulo:0, x:0, y:0, fundo:'#e5eee1', transparente:false}
const limitar = (n,a,b) => Math.max(a, Math.min(n, b))
const novoId = () => 'local-' + Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2,'0')).join('')
const avisar = texto => { el('estado').textContent = texto }
const local = id => /^local-[a-f0-9-]{36}$/.test(id)
const selecao = el('personagem')
let catalogo, perfis, banco, versoes=[], ficha, item, foto, alterado=false, geracao=0

// O histórico é de acréscimo. Restaurar algo antigo só troca a cópia em edição.
function abrirBanco(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('estudio-tales-avatares',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('versoes',{keyPath:'numero',autoIncrement:true})
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
function transacao(modo,operacao){
  return new Promise((resolve,reject)=>{
    const t=banco.transaction('versoes',modo)
    const req=operacao(t.objectStore('versoes'))
    t.oncomplete=()=>resolve(req.result)
    t.onabort=()=>reject(t.error)
  })
}
function listar(){
  const nomes = new Map(catalogo.map(i=>[i.id,i.nome]))
  for(const v of versoes)if(local(v.id))nomes.set(v.id,v.nome)
  if(ficha && local(ficha.id))nomes.set(ficha.id,ficha.nome)
  selecao.replaceChildren(...[...nomes].map(([id,nome])=>new Option(nome,id)))
  if(ficha)selecao.value=ficha.id
}
function painel(id){
  for(const b of document.querySelectorAll('nav button')){
    const ativo = b.getAttribute('aria-controls')===id
    b.setAttribute('aria-pressed',ativo)
    el(b.getAttribute('aria-controls')).hidden=!ativo
  }
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>painel(b.getAttribute('aria-controls'))
function editou(){
  alterado=true
  avisar('Alterações ainda não salvas.')
}
function desenhar(){
  const l=tela.width
  ctx.clearRect(0,0,l,l)
  if(!ficha.transparente){ctx.fillStyle=ficha.fundo;ctx.fillRect(0,0,l,l)}
  if(!foto)return
  const atlas = !ficha.imagem && Number.isInteger(item?.quadro)
  const q = atlas ? item.quadro : 0
  const w=foto.naturalWidth/(atlas?3:1), h=foto.naturalHeight/(atlas?2:1)
  const escala=l*ficha.escala/100/Math.max(w,h)
  ctx.save()
  ctx.translate(l*(.5+ficha.x),l*(.5+ficha.y))
  ctx.rotate(ficha.angulo*Math.PI/180)
  ctx.scale(escala,escala)
  if(!atlas)ctx.drawImage(foto,-w/2,-h/2,w,h)
  else ctx.drawImage(foto,(q%3)*w,Math.floor(q/3)*h,w,h,-w/2,-h/2,w,h)
  ctx.restore()
  // Mesma correção no PNG e na prévia, inclusive no Safari sem CanvasFilter.
  if(ficha.brilho===100 && ficha.saturacao===100)return
  const pixels=ctx.getImageData(0,0,l,l), rgb=pixels.data
  const s=ficha.saturacao/100, b=ficha.brilho/100
  for(let i=0;i<rgb.length;i+=4){
    const cinza=(.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2])*(1-s)
    rgb[i]=(cinza+rgb[i]*s)*b
    rgb[i+1]=(cinza+rgb[i+1]*s)*b
    rgb[i+2]=(cinza+rgb[i+2]*s)*b
  }
  ctx.putImageData(pixels,0,0)
}
let quadro=0
function mostrar(){
  if(!quadro)quadro=requestAnimationFrame(()=>{quadro=0;desenhar()})
}
function atualizar(){
  for(const chave in ajustes){
    el(chave).value=ficha[chave]
    el(chave+'Valor').textContent=ficha[chave]+(chave==='angulo'?'°':'%')
  }
  el('fundo').value=ficha.fundo
  el('transparente').checked=ficha.transparente
  mostrar()
}
async function retrato(){
  const atual=++geracao
  foto=null
  el('png').disabled=true
  el('fonte').textContent=ficha.pose || (item ? item.tipo+' · '+item.origem : 'Criação local')
  mostrar()
  const src=ficha.imagem||item?.imagem
  if(!src)return
  const img=new Image()
  img.src=src
  try {await img.decode()} catch {
    if(atual===geracao)avisar('Imagem indisponível. Escolha outro arquivo.')
    return
  }
  if(atual!==geracao)return
  foto=img
  el('png').disabled=false
  desenhar()
}
function historico(){
  el('historico').replaceChildren(...versoes.filter(v=>v.id===ficha.id).reverse().map((v,i,lista)=>{
    const b=document.createElement('button')
    b.textContent='V'+(lista.length-i)+' · '+v.nome+' · '+new Date(v.hora).toLocaleString('pt-BR')
    b.onclick=()=>{if(podeTrocar()){abrir(v.id,v);editou();painel('aparencia')}}
    return b
  }))
  if(!el('historico').childElementCount)el('historico').textContent='Nenhuma versão local salva.'
}
function abrir(id, copia){
  item=catalogo.find(i=>i.id===id)
  const perfil=perfis[id]
  const inicial={id,nome:item?.nome||'Novo personagem',dna:perfil?.dna||'',anatomia:perfil?.anatomia||'',decisao:'',etapas:[],imagem:'',pose:'',...padrao}
  const salva=copia||versoes.findLast(v=>v.id===id)
  ficha=salva?structuredClone(salva):inicial
  delete ficha.numero
  delete ficha.hora
  alterado=false
  listar()
  history.replaceState(null,'',location.pathname+'#'+id)
  el('modelo').hidden=el('blender').hidden=!perfil
  el('glb').hidden=!perfil?.modelo
  el('original').hidden=el('arte').hidden=!item
  el('giro').hidden=!perfil
  el('movimentos').href='movimentos.html'+(id==='pinguim'?'#pinguim':'')
  el('compararJogo').hidden=el('jogar').hidden=id!=='pasqualin'
  if(item)el('original').href=origem(item.fonte)
  if(perfil){
    el('modelo').href=perfil.visor
    el('giro').href='qualidade.html#'+id
    el('blender').href=perfil.blender
    if(perfil.modelo)el('glb').href=perfil.modelo
  }
  for(const campo of campos)el(campo).value=ficha[campo]
  marcos.forEach((_,i)=>el('etapa'+i).checked=ficha.etapas.includes(i))
  historico()
  atualizar()
  avisar(salva?'Versão local aberta.':item?'O original fica preservado.':'Escolha uma imagem e preencha a ficha.')
  return retrato()
}
const podeTrocar=()=>!alterado||confirm('Sair sem salvar estas alterações?')
selecao.onchange=()=>{if(podeTrocar())abrir(selecao.value);else selecao.value=ficha.id}
el('criar').onclick=()=>{if(podeTrocar()){abrir(novoId());painel('dados');el('nome').select()}}
for(const [chave,[titulo,min,max]] of Object.entries(ajustes)){
  const label=document.createElement('label')
  const valor=document.createElement('output'),controle=document.createElement('input')
  valor.id=chave+'Valor'
  Object.assign(controle,{type:'range',min,max,id:chave})
  controle.oninput=()=>{ficha[chave]=controle.valueAsNumber;atualizar();editou()}
  label.htmlFor=chave
  label.append(titulo,valor,controle)
  el('ajustes').append(label)
}
for(const campo of campos)el(campo).oninput=()=>{ficha[campo]=el(campo).value;editou()}
marcos.forEach((nome,i)=>{
  const label=document.createElement('label'), caixa=document.createElement('input')
  Object.assign(caixa,{type:'checkbox',id:'etapa'+i})
  caixa.onchange=()=>{ficha.etapas=marcos.map((_,j)=>j).filter(j=>el('etapa'+j).checked);editou()}
  label.append(caixa,nome)
  el('etapas').append(label)
})
el('repor').onclick=()=>{Object.assign(ficha,padrao);atualizar();editou()}
el('arte').onclick=()=>{ficha.imagem=ficha.pose='';retrato();editou()}
el('fundo').oninput=()=>{ficha.fundo=el('fundo').value;ficha.transparente=false;atualizar();editou()}
el('transparente').onchange=()=>{ficha.transparente=el('transparente').checked;mostrar();editou()}
let arrasto
tela.onpointerdown=e=>{
  if(!e.isPrimary || !foto)return
  tela.setPointerCapture(e.pointerId)
  arrasto=[e.clientX,e.clientY,ficha.x,ficha.y]
}
tela.onpointermove=e=>{
  if(!tela.hasPointerCapture(e.pointerId)||!arrasto)return
  ficha.x=limitar(arrasto[2]+(e.clientX-arrasto[0])/tela.clientWidth,-.85,.85)
  ficha.y=limitar(arrasto[3]+(e.clientY-arrasto[1])/tela.clientHeight,-.85,.85)
  mostrar();editou()
}
tela.onlostpointercapture=()=>arrasto=null
el('salvar').onclick=async()=>{
  if(!ficha.nome.trim()){painel('dados');el('nome').focus();avisar('Dê um nome ao personagem.');return}
  if(!banco){avisar('Armazenamento indisponível. Exporte a ficha em Versões.');return}
  const v=structuredClone({...ficha,hora:Date.now()})
  el('salvar').disabled=true
  try{
    v.numero=await transacao('readwrite',loja=>loja.add(v))
    versoes.push(v)
    if(v.id===ficha.id){
      listar();historico()
      const {hora,numero,...dados}=v
      if(JSON.stringify(dados)===JSON.stringify(ficha)){
        alterado=false
        avisar('Versão salva neste navegador. Veja em Versões.')
      }
    }
  }catch{avisar('Não foi possível salvar. Exporte a ficha em Versões.')}
  finally{el('salvar').disabled=false}
}
function baixar(blob,ext){
  if(!blob)return avisar('Falha ao exportar. Tente novamente.')
  const a=document.createElement('a')
  a.download=ficha.id+'.'+ext
  a.href=URL.createObjectURL(blob)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
el('png').onclick=()=>{desenhar();tela.toBlob(blob=>baixar(blob,'png'))}
el('json').onclick=()=>baixar(new Blob([JSON.stringify({formato:'estudio.ficha.1',ficha},null,2)],{type:'application/json'}),'json')
function importar(botao,entrada,ler){
  el(botao).onclick=()=>el(entrada).click()
  el(entrada).onchange=async e=>{
    const arquivo=e.target.files?.[0]
    e.target.value=''
    if(!arquivo)return
    try{
      if(arquivo.size>12582912)throw Error()
      await ler(arquivo)
    }catch{avisar('Arquivo inválido ou maior que 12 MB.')}
  }
}
importar('mudar','arquivo',async arq=>{
  if(!['image/jpeg','image/png','image/webp'].includes(arq.type))throw Error()
  const atual=geracao
  const img=await createImageBitmap(arq)
  const aux=document.createElement('canvas')
  const fator=Math.min(1,1280/Math.max(img.width,img.height))
  aux.width=Math.max(1,Math.round(img.width*fator))
  aux.height=Math.max(1,Math.round(img.height*fator))
  aux.getContext('2d').drawImage(img,0,0,aux.width,aux.height)
  img.close()
  if(atual!==geracao)return
  ficha.imagem=aux.toDataURL()
  ficha.pose='Imagem local'
  await retrato();editou()
})
importar('importar','entrada',async arq=>{
  const {formato,ficha:v}=JSON.parse(await arq.text())
  if(formato!=='estudio.ficha.1'||(!catalogo.some(i=>i.id===v.id)&&!local(v.id)))throw Error()
  const segura={id:v.id}
  for(const chave of [...campos,'pose']){
    if(typeof v[chave]!=='string'||v[chave].length>(el(chave)?.maxLength||100))throw Error()
    segura[chave]=v[chave]
  }
  for(const chave of [...Object.keys(ajustes),'x','y']){
    const [,min,max]=ajustes[chave]||[0,-.85,.85]
    if(!Number.isFinite(v[chave])||v[chave]<min||v[chave]>max)throw Error()
    segura[chave]=v[chave]
  }
  if(!/^#[0-9a-f]{6}$/i.test(v.fundo)||typeof v.imagem!=='string')throw Error()
  if(v.imagem){
    if(!/^data:image\/png;base64,/.test(v.imagem))throw Error()
    const img=new Image()
    img.src=v.imagem
    await img.decode()
    if(Math.max(img.width,img.height)>1280)throw Error()
  }
  if(!podeTrocar())return
  abrir(v.id,{...segura,imagem:v.imagem,fundo:v.fundo,transparente:v.transparente===true,etapas:marcos.map((_,i)=>i).filter(i=>v.etapas.includes(i))})
  painel('aparencia');editou()
})
async function iniciar(){
  const pose=new URLSearchParams(location.search).has('pose')
  const id=location.hash.slice(1)
  ;[catalogo,perfis]=await Promise.all(['catalogo','personagens'].map(async arq=>(await fetch(arq+'.json')).json()))
  try{banco=await abrirBanco();versoes=await transacao('readonly',loja=>loja.getAll())}catch{banco=null}
  el('guia').href=guia
  el('jogar').href=jogo
  await abrir(id==='novo'?novoId():catalogo.some(i=>i.id===id)||local(id)?id:catalogo[0].id)
  if(pose && perfis[id]){
    const chave='estudio.pose.'+id
    const dados=JSON.parse(sessionStorage.getItem(chave))
    if(dados){
      sessionStorage.removeItem(chave)
      Object.assign(ficha,padrao,{imagem:dados.imagem,pose:dados.versao})
      atualizar();await retrato();editou()
    }
  }
}
iniciar().catch(()=>avisar('O editor não carregou. Reabra pelo Acervo.'))
