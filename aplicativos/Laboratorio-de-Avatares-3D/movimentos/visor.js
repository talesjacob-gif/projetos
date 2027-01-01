import * as T from '../vendor/three.bundle.js'
import { criarCena, iluminar } from '../cena.js'
import { prepararFilhote } from '../pinguim.js'
import { projeto } from '../projeto.js'

const el = id => document.getElementById(id)
const tela = el('animacao')
const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
const kit = {
  character:'Personagem', 'block-coin':'Bloco de moeda', 'brick':'Tijolo', 'brick-particle':'Fragmento de tijolo',
  cloud:'Nuvem', coin:'Moeda', dust:'Poeira', flag:'Bandeira', grass:'Grama', 'grass-small':'Grama baixa',
  platform:'Plataforma', 'platform-medium':'Plataforma média', 'platform-large':'Plataforma grande',
  'platform-grass-large-round':'Plataforma redonda', 'platform-falling':'Plataforma móvel',
}
const nomes = {
  Respirar_e_olhar:'Respirar', vergonha:'Vergonha', pulo:'Pulo',
  idle:'Repouso', walk:'Caminhar', jump:'Saltar',
}
const fontes = {
  pasqualin: ['V10 · Em estudo', 'Estúdio Tales · A V10 acrescenta movimento à V9.1. A partida continua na versão aprovada.', 'Ver V9.1', 'index.html'],
  pinguim: ['Pinguim · C', 'Estúdio Tales · Estes três clipes pertencem à versão C. O estudo da caminhada na neve está na versão E.', 'Abrir Pinguim E', 'acervo.html#pinguim'],
  character: ['Kenney · CC0', 'Starter Kit 3D Platformer · Modelos CC0 da Kenney com a textura incorporada ao GLB.', 'Ver os originais no GitHub ↗', 'https://github.com/talesjacob-gif/projetos/tree/e9f729113ed9075feb0bb414bffdadd1074eae10/biblioteca/exemplos/plataforma_3d'],
}
for (const [id,nome] of Object.entries(kit)) el('modeloKit').add(new Option(nome,id))
el('receita').href = projeto + '/movimentos'
const gestos = fetch('movimentos/gestos.json').then(r=>r.json())
const segundos = s => s.toFixed(1).replace('.',',')
let motor, atual, pedido=0, quadro=0, ultimo=0, ativo=false, t=0, angulo=0, dedo
let play=true

function desenhar(){
  if(!atual) return
  const {camera,cena,render} = motor
  const {grupo,raio,centro,acao,mixer,sombra} = atual
  if(acao){
    const fim=acao.getClip().duration
    mixer.setTime(Math.min(t, fim-1e-6))
    el('tempo').value=t
    el('duracao').textContent=segundos(t)+' / '+segundos(fim)+' s'
  }
  const pas=grupo==='pasqualin'
  const lateral=Math.abs(Math.sin(angulo))
  const bote=pas && acao?.getClip().name==='capturar'
  const d=pas ? (bote ? 1.95+1.35*lateral : 1.68+1.09*lateral**.75) : raio
  const h=pas ? .1 : grupo==='pinguim' ? 0 : .19
  const z=pas ? (bote ? .68 : -.06*lateral) : centro.z
  const distancia=grupo==='pinguim'?2:10
  Object.assign(camera,{left:-d,right:d,top:d,bottom:-d})
  camera.position.set(Math.sin(angulo)*Math.cos(h),Math.sin(h),Math.cos(angulo)*Math.cos(h))
    .multiplyScalar(distancia).add(new T.Vector3(centro.x,centro.y,z))
  camera.lookAt(centro.x,centro.y,z)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  sombra?.(camera.matrixWorldInverse)
  el('piso').style.top=(44.5+(pas ? 66.5 : 50*centro.y)/d)+'%'
  render.render(cena,camera)
}

function redimensionar(){
  if(!motor || !tela.clientWidth) return
  const px=Math.round(tela.clientWidth*Math.min(devicePixelRatio,2))
  if(px!==tela.width) motor.render.setSize(px,px,false)
  desenhar()
}
function rodar(agora){
  if(!ativo)return
  if(ultimo) t=(t+(agora-ultimo)*.001*Number(el('ritmo').value))%atual.acao.getClip().duration
  ultimo=agora
  desenhar()
  quadro=requestAnimationFrame(rodar)
}
function executar(sim){
  cancelAnimationFrame(quadro)
  ativo=Boolean(sim && atual?.acao && !document.hidden)
  el('tocar').setAttribute('aria-label',ativo?'Pausar':'Reproduzir')
  el('icone').setAttribute('d',ativo?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4l13 8L6 20z')
  ultimo=0
  if(ativo) quadro=requestAnimationFrame(rodar)
}
function exibir(nome){
  const {clipes,mixer,rotulos,id}=atual
  if(nome==='capturar' && angulo===0) angulo=1.09
  else if(atual.acao?.getClip().name==='capturar' && angulo===1.09) angulo=0
  atual.acao?.stop()
  const clip=clipes.find(c=>c.name===nome) || clipes[0]
  atual.acao=clip ? mixer.clipAction(clip).reset().play() : null
  t=0
  el('controle').hidden=!clip
  el('titulo').textContent=clip?'Movimentos':'Modelo estático'
  el('tempo').max=clip?.duration||1
  let descricao='Arraste o modelo para girar. Este arquivo contém a malha e a textura, sem animações.'
  if(clip){
    descricao=rotulos[clip.name]?.descricao || 'Arraste para girar. Pause e deslize a linha do tempo para examinar uma pose.'
    for(const b of el('gestos').children)b.setAttribute('aria-pressed',String(b.dataset.nome===clip.name))
  }
  el('explicacao').textContent=descricao
  history.replaceState(null,'','#'+id+(clip?'/'+clip.name:''))
  desenhar()
  executar(play)
}

function ajustarKit(obj){
  const min=new T.Vector3(Infinity,Infinity,Infinity), max=min.clone().multiplyScalar(-1)
  obj.updateMatrixWorld(true)
  obj.traverse(no=>{
    if(!no.isMesh)return
    no.geometry.computeBoundingBox()
    const caixa=no.geometry.boundingBox.clone().applyMatrix4(no.matrixWorld)
    min.min(caixa.min)
    max.max(caixa.max)
  })
  const centro=min.clone().lerp(max,.5)
  const tamanho=max.clone().sub(min)
  const raio=Math.max(tamanho.y,Math.hypot(tamanho.x,tamanho.z))*.65
  return {centro,raio}
}
function liberar(obj){
  obj.removeFromParent()
  obj.traverse(no=>{
    no.geometry?.dispose()
    no.material?.map?.dispose()
    no.material?.dispose()
  })
}
async function abrir(id,nome){
  if(!Object.hasOwn(kit,id) && !['pinguim','pasqualin'].includes(id))id='pasqualin'
  const numero=++pedido
  executar(false)
  if(atual) liberar(atual.obj)
  atual=null
  const kenney=Object.hasOwn(kit,id)
  const grupo=kenney?'character':id
  const pas=id==='pasqualin'
  const arquivo=kenney?'movimentos/kenney/'+id+'.glb':pas?'pasqualin/v10/Pasqualin.glb':'acervo/pinguim.glb'
  const [versao,credito,origem,url]=fontes[grupo]
  el('versao').textContent=versao
  el('cena').dataset.grupo=grupo
  el('aviso').hidden=false
  el('aviso').textContent='Abrindo o modelo…'
  el('credito').textContent=credito
  el('fonte').textContent=origem
  el('fonte').href=url
  el('glb').href=arquivo
  el('glb').download=pas?'Pasqualin-V10.glb':arquivo.split('/').pop()
  el('blend').hidden=!pas
  el('kits').hidden=!kenney
  if(kenney)el('modeloKit').value=id
  el('gestos').replaceChildren()
  el('controle').hidden=true
  el('explicacao').textContent=''
  el('titulo').textContent=kenney?kit[id]:'Movimentos'
  el('piso').hidden=kenney && id!=='character'
  for(const b of el('colecao').children)b.setAttribute('aria-pressed',String(b.dataset.id===grupo))
  try{
    motor??=criarCena(T,tela)
    const [glb,rotulos]=await Promise.all([motor.loader.loadAsync(arquivo),gestos])
    const obj=glb.scene
    if(numero!==pedido){liberar(obj);return}
    angulo=kenney?-.39:0
    const clipes=glb.animations.filter(c=>c.name!=='static')
    const mixer=new T.AnimationMixer(obj)
    let sombra,centro,raio
    if(pas){
      obj.position.y=-1.38
      iluminar(motor,obj,'v91')
      centro=new T.Vector3(-.026,-.04,0)
    }else{
      iluminar(motor,obj,'v1')
      if(kenney){
        const medidas=ajustarKit(obj)
        centro=medidas.centro
        raio=medidas.raio
        if(id==='character'){centro.y+=.08*raio;raio*=1.09}
      }else{
        sombra=prepararFilhote(obj)
        centro=new T.Vector3(0,.35,0)
        raio=.45
      }
    }
    motor.cena.add(obj)
    atual={id,grupo,clipes,mixer,obj,rotulos,centro,raio,sombra}
    for(const clip of clipes){
      const btn=document.createElement('button'), tempo=document.createElement('span')
      btn.dataset.nome=clip.name
      btn.textContent=rotulos[clip.name]?.nome || nomes[clip.name] || clip.name
      tempo.textContent=segundos(clip.duration)+' s'
      btn.append(tempo)
      btn.onclick=()=>exibir(clip.name)
      el('gestos').append(btn)
    }
    redimensionar()
    exibir(nome)
    el('aviso').hidden=true
  }catch(erro){
    if(numero!==pedido)return
    console.error(erro)
    el('aviso').textContent='O 3D não abriu. Tente outro modelo ou baixe o GLB para abrir no Blender.'
  }
}

el('tocar').onclick=()=>{play=!ativo; executar(play)}
el('tempo').oninput=()=>{play=false; executar(false);t=Number(el('tempo').value);desenhar()}
el('girar').onclick=()=>{angulo+=Math.PI/2;desenhar()}
for(const b of el('colecao').children)b.onclick=()=>abrir(b.dataset.id)
el('modeloKit').onchange=e=>abrir(e.target.value)
tela.onpointerdown=e=>{
  if(!e.isPrimary)return
  dedo=e
  tela.setPointerCapture(e.pointerId)
}
tela.onpointermove=e=>{
  if(dedo?.pointerId!==e.pointerId)return
  angulo+=(dedo.clientX-e.clientX)*5/tela.clientWidth
  dedo=e
  desenhar()
}
tela.onlostpointercapture=e=>{if(dedo?.pointerId===e.pointerId)dedo=null}
tela.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return
  e.preventDefault()
  angulo=e.key==='Home'?0:angulo+(e.key==='ArrowLeft'?-1:1)*Math.PI/8
  desenhar()
}
document.addEventListener('visibilitychange',()=>executar(play))
reduzir.onchange=()=>{play=!reduzir.matches;executar(play)}
new ResizeObserver(redimensionar).observe(tela)
function endereco(){abrir(...location.hash.slice(1).split('/'))}
window.addEventListener('hashchange',endereco)
play=!reduzir.matches
endereco()
