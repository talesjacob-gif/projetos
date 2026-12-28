import { acabamento } from './escamas.js'
import { projeto, registro } from './projeto.js'
const el = id => document.getElementById(id)
const canvas = el('tela')
const modos = ['modelo','imagens','comparacao']
const paineis = ['mundo','galeria','comparar']
const fotos = ['Pasqualin','vista0','vista1','vista2']
const rotulos = ['Pose principal','Frente','Perfil','Costas']
const nomes = {v1:'V1',v2:'V2',v3:'V3',v4:'V4',v41:'V4.1',v42:'V4.2',v43:'V4.3',v44:'V4.4',v5:'V5',v6:'V6',v7:'V7',v8:'V8',v9:'V9'}
const versoes = Object.keys(nomes)
const comRecorte = v => v==='v7'||v==='v8'||v==='v9'
const comSombra = v => v==='v6'||comRecorte(v)
const comPoses = v => ['v4','v41','v42','v43','v44','v5','v6','v7','v8','v9'].includes(v)
const nomeVersao = v => nomes[v]
let recorte = 'recorteOlhos', ladoALado = false
const poses = ['desconfiado','curioso','sorriso']
const detalhes = [...poses,'argila']
const legendas = ['Desconfiado','Curioso','Sorriso','Argila']
let perfil=0, olhosLaterais=false
const vistas={retrato:0,perfil0:69,costas:159,perfil1:-111,frente:-21}
const rad=graus=>graus*Math.PI/180
const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
const cache = new Map()
let foco = false, pose = poses[0], sorriso = 0, curioso = 0
const limite = (n,a,b) => Math.max(a, Math.min(b,n))
let versao, modo, foto = 0, modelo, motor, carga = 0, falhou = false
let angulo = 0, altura = .1, zoom = 1, seguir = false, pisca = 0
let alvoX = 0, alvoY = 0, olhoX = 0, olhoY = 0, quadro = 0, ultimo = 0, temporizador
if(projeto) el('github').href=projeto
else el('github').hidden=true
if(registro) el('registro').href=registro
else el('registro').hidden=true
function pasta(v=versao) { return './pasqualin/'+nomeVersao(v).toLowerCase()+'/' }
function pressao(id, ativo) { el(id).setAttribute('aria-pressed',String(ativo)) }
function dica() {
  el('dica').textContent = modo==='comparacao' ?
    (recorte==='perfis' ? 'V8 em cima e V9 embaixo, na mesma escala. Toque em Outro lado para inverter.' :
     recorte==='inteiro' ? 'Deslize a divisória para comparar os detalhes.' :
     recorte==='argila' ? 'Observe o perfil da coroa e o volume dos supercílios.' :
     recorte==='recorteCoroa' ? 'Siga a linha das escamas da nuca até a testa.' :
     recorte==='recorteNariz' ? (ladoALado ? 'Compare as escamas que descem até as narinas.' :
        'Deslize para comparar a ponte e as duas narinas.') :
     recorte==='recorteFocinho' ? 'Compare a luz sobre as narinas e a borda da boca.' :
     'Observe a curva e as dobras das pálpebras inferiores.') :
    modo==='imagens' ? (falhou ? '3D indisponível aqui. Navegue pelas imagens.' : 'Use as setas para ver os outros ângulos.') :
    seguir ? 'Mova o dedo para guiar o olhar.' : 'Arraste para girar. Use dois dedos para ampliar.'
}
function galeria(indice) {
  const lista=versao==='v9' ? [...fotos,'perfil0','perfil1',...detalhes] :
    comPoses(versao) ? [...fotos,...detalhes] : fotos
  foto=(indice+lista.length)%lista.length
  const nomes=versao==='v9' ? [...rotulos,'Perfil ←','Perfil →',...legendas] : [...rotulos,...legendas]
  const nome=nomes[foto]
  el('foto').src=pasta()+lista[foto]+'.png'
  el('foto').alt='Pasqualin · '+nome
  el('legenda').textContent=nome+' · '+(foto+1)+'/'+lista.length
}
function iniciar3D(T) {
  const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  const cena=new T.Scene(), camera=new T.OrthographicCamera(-2,2,2,-2,.01,40)
  const luz=new T.Light(0xfffcee,.95)
  luz.isAmbientLight=true
  cena.add(luz)
  function sol(x,y,z,potencia,cor) {
    const l=new T.DirectionalLight(cor,potencia)
    l.position.set(x,y,z);cena.add(l)
    return l
  }
  const principal=sol(4,4,2,2.55,0xfff4cb)
  // Um único mapa de sombra para o relevo a partir da V6. A câmera da luz
  // envolve o personagem mesmo ao abrir as pálpebras.
  principal.shadow.mapSize.set(1024,1024)
  Object.assign(principal.shadow.camera,{left:-1.85,right:1.85,bottom:-1.85,top:1.85,near:2,far:9})
  principal.shadow.camera.updateProjectionMatrix()
  principal.shadow.normalBias=.009
  principal.shadow.bias=-.00035
  const recorteLuz=sol(-3,3,-3,2.3,0xfff1bf)
  const janela=sol(-3,1,3,.7,0xf2fcff)
  // No celular o recorte do focinho usa uma fonte pontual de curto alcance.
  // A sombra continua a cargo apenas da luz principal.
  const focinho=new T.Light(0xffed75,.76)
  Object.assign(focinho,{type:'PointLight',isPointLight:true,distance:1.13,decay:2,visible:false})
  focinho.position.set(.61,.45,2.12)
  cena.add(focinho)
  motor={render,cena,camera,luz,principal,recorteLuz,janela,focinho,loader:new T.GLTFLoader()}
  new ResizeObserver(redimensionar).observe(el('mundo'))
}
function redimensionar(){
  if (!motor || modo!=='modelo' || !canvas.clientWidth) return
  motor.render.setPixelRatio(Math.min(devicePixelRatio,2))
  motor.render.setSize(canvas.clientWidth,canvas.clientHeight,false)
  desenhar()
}
function desenhar(){
  if (!modelo || modo!=='modelo') return
  const {camera,cena,render}=motor
  // No detalhe, o giro continua centrado na cabeça em qualquer ângulo.
  // As câmeras 01 e 05 a partir da V6 enxergam 3,36 e 2,32 unidades de largura.
  const enquadrar=comSombra(versao)
  // De perfil o nariz e a cauda ocupam mais espaço. A câmera
  // acompanha a rotação sem cortar as extremidades da V9.
  const v9=versao==='v9'
  const lateral=Math.abs(Math.sin(angulo))
  const vertical=Math.abs(Math.sin(altura))
  const escala=v9 ? (foco ? 1.19+.38*Math.max(lateral,vertical) :
    Math.max(1.68+1.04*Math.pow(lateral,.75),1.55+1.18*vertical)) :
    enquadrar ? (foco ? 1.16 : 1.68) : (foco ? 1.24 : 1.78)
  const d=escala/zoom
  camera.left=-d;camera.right=d;camera.top=d;camera.bottom=-d
  camera.position.set(10*Math.sin(angulo)*Math.cos(altura),10*Math.sin(altura),10*Math.cos(angulo)*Math.cos(altura))
  if(foco){
    const centroY=v9 ? .394 : enquadrar ? .37 : .42
    const centroZ=v9 ? .952 : .72
    camera.position.x-=.366;camera.position.y+=centroY;camera.position.z+=centroZ
    camera.lookAt(-.366,centroY,centroZ)
  }else if(enquadrar){
    camera.position.x-=.026;camera.position.y-=.04
    const centroZ=v9 ? -.06*lateral : 0
    camera.position.z+=centroZ
    camera.lookAt(-.026,-.04,centroZ)
  }else{
    camera.lookAt(0,0,0)
    camera.top-=.095;camera.bottom-=.095
  }
  camera.updateProjectionMatrix()
  const base=el('sombra').style
  base.top=(50+(v9 ? 66.5/escala : enquadrar ? 39.6 : 36.1)*zoom*Math.cos(altura))+'%'
  base.width=74*zoom+'%';base.height=11*zoom+'%'
  base.opacity=foco ? 0 : limite(1-Math.abs(altura-.1)*3,0,1)
  render.render(cena,camera)
}
function expressao(fecho) {
  if(!modelo || versao==='v1') return
  if(comPoses(versao)){
    const face=modelo.getObjectByName('Rosto')
    face.morphTargetInfluences[face.morphTargetDictionary.Sorriso]=sorriso
    face.morphTargetInfluences[face.morphTargetDictionary.Curioso]=curioso
    modelo.getObjectByName('Boca').morphTargetInfluences[0]=sorriso
  }
  for(const lado of ['E','D']){
    const olho=modelo.getObjectByName('Olhar_'+lado)
    olho.quaternion.copy(olho.userData.inicial)
    if(versao==='v9'&&olhosLaterais){
      olho.rotation.set(0,rad(lado==='E'?-51:51),0)
      olho.rotateX(rad(lado==='E'?1:2.05))
    }
    olho.rotateY(olhoX);olho.rotateX(olhoY)
    for(const parte of ['superior','inferior']){
      const p=modelo.getObjectByName('Palpebra_'+parte+'_'+lado)
      // A mesma trajetória por fases da receita do Blender.
      const inicio=comPoses(versao) ? (parte==='inferior'?1.02*sorriso:0)-2*curioso : 0
      const passo=3*fecho+(1-fecho)*inicio
      const fases=comPoses(versao) ? [1,2,3,-1,-2] : [1,2,3]
      fases.forEach((fase,j)=>p.morphTargetInfluences[j]=Math.max(0,1-Math.abs(passo-fase)))
    }
  }
}
function mover(t) {
  quadro=0
  if(!modelo || modo!=='modelo' || versao==='v1') return
  const dt=limite(t-ultimo,0,60);ultimo=t
  const k=1-Math.exp(-dt/65)
  olhoX+=(alvoX-olhoX)*k;olhoY+=(alvoY-olhoY)*k
  const c=Number(pose==='curioso'), s=Number(pose==='sorriso')
  const aproximar=(v,alvo)=>reduzir.matches || Math.abs(v-alvo)<.001 ? alvo : v+(alvo-v)*k
  curioso=aproximar(curioso,c);sorriso=aproximar(sorriso,s)
  const u=pisca?limite((t-pisca)/340,0,1):1
  const v=u<.35?u/.35:limite((1-u)/.52,0,1)
  expressao(v*v*(3-2*v));desenhar()
  if(u<1 || curioso!==c || sorriso!==s || Math.abs(alvoX-olhoX)+Math.abs(alvoY-olhoY)>.0005) animar()
}
function animar(){if(!quadro) quadro=requestAnimationFrame(mover)}
function piscar(){
  if(!modelo || versao==='v1' || modo!=='modelo')return
  pisca=performance.now();animar()
}
function agendar(){
  clearTimeout(temporizador)
  if(modo==='modelo' && versao!=='v1' && !document.hidden && !reduzir.matches){
    temporizador=setTimeout(()=>{piscar();agendar()},3900+Math.random()*2700)
  }
}
function escolherPose(nome){
  pose=nome
  for(const id of poses)pressao(id,id===pose)
  if(modelo)animar()
}
function focar(ativo){
  foco=ativo;zoom=1
  el('foco').querySelector('span').textContent=foco?'Corpo':'Rosto'
  pressao('foco',foco)
  desenhar()
}
function escolherVista(id){
  if(!modelo||versao!=='v9')return
  const alinhado=id!=='retrato'
  olhosLaterais=alinhado && id!=='frente'
  const cabeca=modelo.getObjectByName('Olhar_E').parent
  cabeca.quaternion.copy(cabeca.userData.retrato)
  if(alinhado)cabeca.rotation.set(0,rad(-21),0)
  angulo=rad(vistas[id]);altura=alinhado ? .081 : .10
  zoom=1;seguir=false;pressao('seguir',false)
  olhoX=olhoY=alvoX=alvoY=0
  for(const key of Object.keys(vistas))pressao(key,key===id)
  expressao(0);desenhar();dica()
}
for(const id of Object.keys(vistas))el(id).onclick=()=>escolherVista(id)
function soltarVista(){
  if(versao==='v9')for(const key of Object.keys(vistas))pressao(key,false)
}
function restaurar(){
  sorriso=curioso=0
  escolherVista('retrato')
  escolherPose(poses[0])
  focar(false)
  angulo=0;altura=.10;zoom=1;olhoX=olhoY=alvoX=alvoY=pisca=0
  seguir=false;pressao('seguir',false);expressao(0);desenhar();dica()
}
async function abrir(){
  const atual=++carga, chave=versao
  el('angulos').hidden=true
  el('carregando').hidden=false
  for(const id of ['piscar','seguir','foco',...poses]) el(id).disabled=true
  try{
    if(!motor) {
      const T=await import('./vendor/three.bundle.js')
      if(atual!==carga)return
      iniciar3D(T)
    }
    if(!cache.has(chave)) cache.set(chave,motor.loader.loadAsync(pasta()+'Pasqualin.glb'))
    const arquivo=await cache.get(chave)
    if(atual!==carga)return
    modelo=arquivo.scene;modelo.position.y=-1.38
    // Luz quente na lateral das escamas. Restaurar a iluminação de
    // cada versão inclusive ao reabrir uma cena que já está em memória.
    const sombra=comSombra(chave), luzQuente=chave==='v5'||sombra
    motor.focinho.visible=comRecorte(chave)
    motor.focinho.position.set(...(chave==='v9'?[.55,.46,2.65]:[.61,.45,2.12]))
    motor.render.shadowMap.enabled=sombra
    motor.principal.castShadow=sombra
    if(sombra)modelo.traverse(o=>{
      if(o.isMesh)o.receiveShadow=o.castShadow=true
    })
    motor.luz.color.setHex(sombra ? 0xffecba : 0xfffcee)
    motor.janela.color.setHex(sombra ? 0xfff6e4 : 0xf2fcff)
    motor.janela.intensity=sombra ? .84 : .7
    motor.principal.color.setHex(comRecorte(chave) ? 0xffec90 : sombra ? 0xffefad : 0xfff4cb)
    motor.recorteLuz.position.set(-3,sombra ? 1.65 : 3,sombra ? -4.7 : -3)
    motor.luz.intensity=chave==='v4' ? 1.13 : sombra ? 1.22 : luzQuente ? 1.02 : .95
    motor.principal.intensity=sombra ? 3.84 : luzQuente ? 3.58 : 2.55
    motor.principal.position.set(4,sombra ? 3.65 : luzQuente ? 3.15 : 4,sombra ? 1.8 : luzQuente ? 2.5 : 2)
    motor.recorteLuz.intensity=sombra ? 2.34 : luzQuente ? 3.05 : 2.3
    if(chave==='v3' || comPoses(chave)) acabamento(modelo,chave)
    if(chave!=='v1'){
      for(const lado of ['E','D']){
        const o=modelo.getObjectByName('Olhar_'+lado)
        o.userData.inicial??=o.quaternion.clone()
      }
    }
    if(chave==='v9'){
      const cabeca=modelo.getObjectByName('Olhar_E').parent
      cabeca.userData.retrato??=cabeca.quaternion.clone()
      el('angulos').hidden=false
    }
    motor.cena.add(modelo)
    el('carregando').hidden=true
    restaurar();redimensionar()
    if(chave==='v9' && vistaInicial){
      escolherVista(vistaInicial)
      vistaInicial=null
    }
    for(const id of ['piscar','seguir','foco',...poses]) el(id).disabled=false
    agendar()
  } catch(e) {
    console.error(e)
    if(atual===carga)alternativa()
  }
}
function alternativa(){
  falhou=true;el('modelo').disabled=true;selecionar('imagens')
}
function selecionar(m){
  modo=m;carga++;clearTimeout(temporizador)
  if(modelo){motor.cena.remove(modelo);modelo=null}
  seguir=false
  modos.forEach((id,i)=>{pressao(id,id===modo);el(paineis[i]).hidden=id!==modo})
  el('angulos').hidden=true
  el('poses').hidden=modo!=='modelo'||!comPoses(versao)
  el('expressao').hidden=modo!=='modelo'||versao==='v1'
  if(m==='modelo') abrir()
  if(m==='imagens') galeria(foto)
  el('baseComparacao').hidden=m!=='comparacao'
  if(m==='comparacao')comparar()
  else dica()
}
function comparar(){
  const base=el('baseVersao')
  el('argila').hidden=!comPoses(versao)
  if(recorte==='argila' && !comPoses(versao))recorte='recorteOlhos'
  el('perfis').hidden=versao!=='v9'
  if(recorte==='perfis' && versao!=='v9')recorte='recorteOlhos'
  const lateral=recorte==='perfis'
  el('inverter').hidden=!lateral
  base.hidden=lateral
  el('comparar').classList.toggle('lateral',lateral)
  el('comparar').classList.toggle('inverso',lateral&&perfil===1)
  const argila=recorte==='argila', nariz=recorte==='recorteNariz'
  const detalhe=recorte!=='inteiro'&&!nariz
  for(const opt of base.options)opt.disabled=opt.value===versao || (argila&&!comPoses(opt.value))
  if(argila){
    // A referência é uma pintura. Usar a versão anterior quando falta o render em argila.
    if(!comPoses(base.value)||base.value===versao){
      const anterior={v9:'v8',v8:'v7',v7:'v6',v6:'v5',v5:'v44',v44:'v43',v43:'v42',v42:'v41',v41:'v4',v4:'v41'}
      base.value=anterior[versao]
    }
  }else if(base.value===versao)base.value=versao==='v3'?'v2':'arte'
  const arte=base.value==='arte'
  const arquivo=argila?'argila.png':'Pasqualin.png'
  if(lateral){
    el('antes').src=pasta()+'v8-perfil'+perfil+'.png'
    el('depois').src=pasta()+'perfil'+perfil+'.png'
    el('rotuloBase').textContent='V8'
  }else{
    el('antes').src=arte?'pasqualin/referencia.png':pasta(base.value)+arquivo
    el('depois').src=pasta()+arquivo
    el('rotuloBase').textContent=arte?'Original':nomeVersao(base.value)
  }
  const material=lateral ? (perfil ? ' de perfil, olhando à direita' : ' de perfil, olhando à esquerda') : argila?' em argila':''
  el('antes').alt=el('rotuloBase').textContent+material
  el('depois').alt='Pasqualin '+nomeVersao(versao)+material
  for(const id of recortes)pressao(id,recorte===id)
  el('comparar').classList.toggle('olhos',detalhe)
  el('comparar').classList.toggle('argila',argila)
  el('comparar').classList.toggle('coroa',recorte==='recorteCoroa')
  el('comparar').classList.toggle('nariz',nariz)
  el('comparar').classList.toggle('focinho',recorte==='recorteFocinho')
  el('dupla').hidden=!nariz
  pressao('dupla',ladoALado)
  el('comparar').classList.toggle('dupla',nariz&&ladoALado)
  el('divisao').hidden=el('corte').hidden=detalhe||(nariz&&ladoALado)
  dica()
}
const recortes=['recorteOlhos','recorteCoroa','recorteNariz','recorteFocinho','argila','inteiro','perfis']
let baseColorida='arte'
for(const id of recortes)el(id).onclick=()=>{
  if(id==='argila' && recorte!=='argila')baseColorida=el('baseVersao').value
  if(id!=='argila' && recorte==='argila')el('baseVersao').value=baseColorida
  recorte=id
  comparar()
}
el('inverter').onclick=()=>{perfil=1-perfil;comparar()}
el('baseVersao').onchange=comparar
el('dupla').onclick=()=>{
  ladoALado=!ladoALado
  comparar()
}
function mudar(v){
  versao=v
  if(foto>=fotos.length)foto=0
  if(comPoses(v)&&v!=='v4')el('baseVersao').value='arte'
  else if(v==='v4')el('baseVersao').value='v3'
  for(const id of versoes){
    pressao(id,id===v)
    el('etapa'+id.slice(1)).classList.toggle('ativa',id===v)
  }
  el('atual').textContent=el('versao').textContent=nomeVersao(v)
  el('blend').href=pasta()+'Pasqualin.blend'
  el('glb').href=pasta()+'Pasqualin.glb'
  el('receita').href=pasta()+'pasqualin.py'
  selecionar(modo||'modelo')
}
for(const id of versoes)el(id).onclick=()=>mudar(id)
for(const id of modos)el(id).onclick=()=>selecionar(id)
el('corte').oninput=e=>el('comparar').style.setProperty('--meio',e.target.value+'%')
el('anterior').onclick=()=>galeria(foto-1)
el('proxima').onclick=()=>galeria(foto+1)
el('piscar').onclick=piscar
el('foco').onclick=()=>focar(!foco)
for(const id of poses)el(id).onclick=()=>escolherPose(id)
el('seguir').onclick=()=>{
  const ativo=!seguir
  if(ativo)escolherVista('retrato')
  angulo=0;altura=.1;olhoX=olhoY=alvoX=alvoY=0;seguir=ativo
  pressao('seguir',ativo);dica()
  if(ativo){alvoX=-.29;alvoY=.04}
  animar()
}
function ampliar(f){zoom=limite(zoom*f,.64,3.4);desenhar()}
el('mais').onclick=()=>ampliar(1.2)
el('menos').onclick=()=>ampliar(1/1.2)
el('reset').onclick=restaurar
const dedos=new Map()
function distancia(){
  const [a,b]=dedos.values();return Math.hypot(a.x-b.x,a.y-b.y)
}
function mirar(e){
  const r=canvas.getBoundingClientRect()
  alvoX=limite((e.clientX-r.left)/r.width,0,1)*.75-.63
  alvoY=.27-limite((e.clientY-r.top)/r.height,0,1)*.46
  animar()
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);dedos.set(e.pointerId,e)
  if(seguir && dedos.size===1)mirar(e)
}
canvas.onpointermove=e=>{
  const a=dedos.get(e.pointerId)
  if(!a)return
  if(dedos.size===2){
    const d=distancia();dedos.set(e.pointerId,e)
    if(d>0)ampliar(distancia()/d)
    return
  }
  if(seguir)mirar(e)
  else{
    soltarVista()
    angulo-=(e.x-a.x)*5/canvas.clientWidth
    altura=limite(altura+(e.y-a.y)*4/canvas.clientHeight,-1.48,1.48)
    desenhar()
  }
  dedos.set(e.pointerId,e)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>dedos.delete(e.pointerId)
canvas.addEventListener('wheel',e=>{e.preventDefault();ampliar(Math.exp(-e.deltaY*.001))},{passive:false})
canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  soltarVista()
  angulo+=({ArrowRight:.15,ArrowLeft:-.15}[e.key]||0)
  altura=limite(altura+({ArrowDown:-.12,ArrowUp:.12}[e.key]||0),-1.48,1.48)
  desenhar()
}
canvas.addEventListener('webglcontextlost',alternativa)
document.addEventListener('visibilitychange',agendar)
const comparacoes = new Map([
  ['#perfil','perfis'], ['#olhos','recorteOlhos'], ['#coroa','recorteCoroa'], ['#focinho','recorteFocinho'],
  ['#nariz','recorteNariz'], ['#relevo','argila'], ['#corpo','inteiro']
])
if(comparacoes.has(location.hash)){
  modo='comparacao'
  recorte=comparacoes.get(location.hash)
}
let vistaInicial=location.hash==='#giro'?'perfil0':null
mudar('v9')
