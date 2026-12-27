import { acabamento } from './escamas.js'
import { projeto, registro } from './projeto.js'
const el = id => document.getElementById(id)
const canvas = el('tela')
const modos = ['modelo','imagens','comparacao']
const paineis = ['mundo','galeria','comparar']
const fotos = ['Pasqualin','vista0','vista1','vista2']
const rotulos = ['Pose principal','Frente','Perfil','Costas']
const cache = new Map()
const limite = (n,a,b) => Math.max(a, Math.min(b,n))
let versao, modo, foto = 0, modelo, motor, carga = 0, falhou = false
let angulo = 0, altura = .1, zoom = 1, seguir = false, pisca = 0
let alvoX = 0, alvoY = 0, olhoX = 0, olhoY = 0, quadro = 0, ultimo = 0, temporizador
if(projeto) el('github').href=projeto
else el('github').hidden=true
if(registro) el('registro').href=registro
else el('registro').hidden=true
function pasta() { return './pasqualin/'+versao+'/' }
function pressao(id, ativo) { el(id).setAttribute('aria-pressed',String(ativo)) }
function dica() {
  el('dica').textContent = modo==='comparacao' ? 'Deslize a divisória para comparar os detalhes.' :
    modo==='imagens' ? (falhou ? '3D indisponível aqui. Navegue pelas imagens.' : 'Use as setas para ver os outros ângulos.') :
    seguir ? 'Mova o dedo para guiar o olhar.' : 'Arraste para girar. Use dois dedos para ampliar.'
}
function galeria(indice) {
  foto=(indice+4)%4
  el('foto').src=pasta()+fotos[foto]+'.png'
  el('foto').alt='Pasqualin · '+rotulos[foto]
  el('legenda').textContent=rotulos[foto]+' · '+(foto+1)+'/4'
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
  }
  sol(4,4,2,2.55,0xfff4cb)
  sol(-3,3,-3,2.3,0xfff1bf)
  sol(-3,1,3,.7,0xf2fcff)
  motor={render,cena,camera,loader:new T.GLTFLoader()}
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
  const d=1.78/zoom
  camera.left=-d;camera.right=d;camera.top=d;camera.bottom=-d
  camera.position.set(10*Math.sin(angulo)*Math.cos(altura),10*Math.sin(altura),10*Math.cos(angulo)*Math.cos(altura))
  camera.lookAt(0,0,0)
  camera.top-=.095;camera.bottom-=.095
  camera.updateProjectionMatrix()
  const base=el('sombra').style
  base.top=(50+36.1*zoom*Math.cos(altura))+'%'
  base.width=74*zoom+'%';base.height=11*zoom+'%'
  base.opacity=limite(1-Math.abs(altura-.1)*3,0,1)
  render.render(cena,camera)
}
function expressao(fecho) {
  if(!modelo || versao==='v1') return
  for(const lado of ['E','D']){
    const olho=modelo.getObjectByName('Olhar_'+lado)
    olho.quaternion.copy(olho.userData.inicial)
    olho.rotateY(olhoX);olho.rotateX(olhoY)
    for(const parte of ['superior','inferior']){
      const p=modelo.getObjectByName('Palpebra_'+parte+'_'+lado)
      for(let j=0;j<3;j++) p.morphTargetInfluences[j]=Math.max(0,1-Math.abs(fecho*3-j-1))
    }
  }
}
function mover(t) {
  quadro=0
  if(!modelo || modo!=='modelo' || versao==='v1') return
  const dt=limite(t-ultimo,0,60);ultimo=t
  const k=1-Math.exp(-dt/65)
  olhoX+=(alvoX-olhoX)*k;olhoY+=(alvoY-olhoY)*k
  const u=pisca?limite((t-pisca)/340,0,1):1
  const v=u<.35?u/.35:limite((1-u)/.52,0,1)
  expressao(v*v*(3-2*v));desenhar()
  if(u<1 || Math.abs(alvoX-olhoX)+Math.abs(alvoY-olhoY)>.0005) animar()
}
function animar(){if(!quadro) quadro=requestAnimationFrame(mover)}
function piscar(){
  if(!modelo || versao==='v1' || modo!=='modelo')return
  pisca=performance.now();animar()
}
function agendar(){
  clearTimeout(temporizador)
  if(modo==='modelo' && versao!=='v1' && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    temporizador=setTimeout(()=>{piscar();agendar()},3900+Math.random()*2700)
  }
}
function restaurar(){
  angulo=0;altura=.10;zoom=1;olhoX=olhoY=alvoX=alvoY=pisca=0
  seguir=false;pressao('seguir',false);expressao(0);desenhar();dica()
}
async function abrir(){
  const atual=++carga, chave=versao
  el('carregando').hidden=false
  el('piscar').disabled=el('seguir').disabled=true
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
    if(chave==='v3') acabamento(modelo)
    if(chave!=='v1'){
      for(const lado of ['E','D']){
        const o=modelo.getObjectByName('Olhar_'+lado)
        o.userData.inicial??=o.quaternion.clone()
      }
    }
    motor.cena.add(modelo)
    el('carregando').hidden=true
    restaurar();redimensionar()
    el('piscar').disabled=el('seguir').disabled=false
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
  el('expressao').hidden=modo!=='modelo'||versao==='v1'
  if(m==='modelo') abrir()
  if(m==='imagens') galeria(foto)
  el('baseComparacao').hidden=m!=='comparacao'
  if(m==='comparacao'){
    el('depois').src=pasta()+'Pasqualin.png'
    comparar()
  }
  dica()
}
function comparar(){
  const base=el('baseVersao')
  if(base.value===versao)base.value='arte'
  for(const opt of base.options)opt.disabled=opt.value===versao
  const arte=base.value==='arte'
  el('antes').src=arte?'pasqualin/referencia.png':'pasqualin/'+base.value+'/Pasqualin.png'
  el('rotuloBase').textContent=arte?'Original':base.value.toUpperCase()
  el('antes').alt=el('rotuloBase').textContent
}
el('baseVersao').onchange=comparar
function mudar(v){
  versao=v
  for(const id of ['v1','v2','v3']){
    pressao(id,id===v)
    el('etapa'+id[1]).classList.toggle('ativa',id===v)
  }
  el('atual').textContent=el('versao').textContent=v.toUpperCase()
  el('blend').href=pasta()+'Pasqualin.blend'
  el('glb').href=pasta()+'Pasqualin.glb'
  el('receita').href=pasta()+'pasqualin.py'
  selecionar(modo||'modelo')
}
for(const id of ['v1','v2','v3'])el(id).onclick=()=>mudar(id)
for(const id of modos)el(id).onclick=()=>selecionar(id)
el('corte').oninput=e=>el('comparar').style.setProperty('--meio',e.target.value+'%')
el('anterior').onclick=()=>galeria(foto-1)
el('proxima').onclick=()=>galeria(foto+1)
el('piscar').onclick=piscar
el('seguir').onclick=()=>{
  const ativo=!seguir
  restaurar();seguir=ativo
  pressao('seguir',ativo);dica()
  if(ativo){alvoX=-.29;alvoY=.04;animar()}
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
  angulo+=({ArrowRight:.15,ArrowLeft:-.15}[e.key]||0)
  altura=limite(altura+({ArrowDown:-.12,ArrowUp:.12}[e.key]||0),-1.48,1.48)
  desenhar()
}
canvas.addEventListener('webglcontextlost',alternativa)
document.addEventListener('visibilitychange',agendar)
mudar('v3')
