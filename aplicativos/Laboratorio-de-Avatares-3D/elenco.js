// Protótipo do Teste de elenco: duas versões do mesmo figurante fazem a mesma cena, com a mesma luz e o mesmo ângulo.
// Descartável. Serve para responder se ver as duas atuando juntas ajuda a escolher. Nenhum jogo é alterado.
import * as T from './vendor/three-elenco.js'

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const FIGURANTE='colecoes/aventureiros/knight.glb', BAU='colecoes/masmorras/chest.glb'
const LARGADA=-4.7, NO_BAU=-1.15, FUSAO=.22, ALVO=1

// A atuação é uma lista de trechos: [movimento, duração, onde termina, ritmo]. Tudo sai do tempo da cena,
// então as duas versões ficam sempre no mesmo instante, também em pausa.
// O ritmo acompanha a velocidade de cada trecho, para o pé não escorregar no chão.
const VERSOES=[
  {nome:'Corajosa', abre:2.2, trechos:[
    ['Idle',.5,LARGADA,1],['Running_A',1.05,NO_BAU,.97],['Interact',1.3,NO_BAU,1],['Cheer',1.67,NO_BAU,1],['Idle',Infinity,NO_BAU,1]]},
  {nome:'Desconfiada', abre:10.35, trechos:[
    ['Idle',1.1,LARGADA,1],['Walking_C',4,-2.1,1.33],['Dodge_Backward',.4,-3,1],['Blocking',1.9,-3,1],
    ['Walking_A',2.3,NO_BAU,1.17],['Interact',1.3,NO_BAU,1],['Idle',Infinity,NO_BAU,1]]}
]
const FIM=11
const ESCOLHIDA=[['Cheer',3.34,0,1],['Idle',Infinity,0,1]], GUARDADA=[['Idle',Infinity,0,1]]
const MOVIMENTOS=['Idle','Running_A','Interact','Cheer','Walking_C','Dodge_Backward','Blocking','Walking_A']
// O figurante traz todas as armas juntas. As duas versões usam as mesmas.
const SOBRA=['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword']

const falha=new URLSearchParams(location.search).get('falha') // ?falha=1 ou 2 mostra a tela de erro
const canvas=$('#palco'), lados=$$('.lado'), nomes=$$('.nome')
const estado={t:0,rodando:!matchMedia('(prefers-reduced-motion: reduce)').matches,escolha:null,enviado:false,desde:0,
  giro:.1,altura:.48,zoom:1}
let sujo=true, render=null, camera=null
const cenas=[null,null]

function luzes(cena){
  cena.background=new T.Color(0xc9c1b1);cena.fog=new T.Fog(0xc9c1b1,13,24)
  cena.add(new T.HemisphereLight(0xfff6e4,0x8b7c68,1.5))
  const sol=new T.DirectionalLight(0xfff0d2,2.6);sol.position.set(4,7,3);sol.target.position.set(0,0,-2)
  sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.normalBias=.03
  Object.assign(sol.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:18})
  cena.add(sol,sol.target)
  const chao=new T.Mesh(new T.CircleGeometry(40,48),new T.MeshStandardMaterial({color:0xb5ab98,roughness:1}))
  chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;cena.add(chao)
  // Marca de fita no chão, onde o ator para. Como num set.
  for(const g of [.7,-.7]){const fita=new T.Mesh(new T.PlaneGeometry(.1,.62),new T.MeshStandardMaterial({color:0xa83e2c,roughness:1}))
    fita.rotation.set(-Math.PI/2,0,g);fita.position.set(0,.012,LARGADA);fita.receiveShadow=true;cena.add(fita)}
}
const abrir=url=>new Promise((ok,nao)=>new T.GLTFLoader().load(url,ok,undefined,nao))

async function montar(n){
  const aviso=lados[n].querySelector('.aviso'), repetir=lados[n].querySelector('.repetir')
  repetir.hidden=true;aviso.textContent='Preparando o ator…';cenas[n]=null;sujo=true
  try{
    if(falha===String(n+1)&&!montar.tentou){montar.tentou=true;throw new Error('falha de teste')}
    const [ator,bau]=await Promise.all([abrir(FIGURANTE),abrir(BAU)])
    const cena=new T.Scene();luzes(cena)
    const corpo=ator.scene;corpo.traverse(o=>{if(SOBRA.includes(o.name))o.visible=false;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}})
    bau.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
    bau.scene.rotation.y=Math.PI;bau.scene.scale.setScalar(.68);cena.add(corpo,bau.scene)
    const mixer=new T.AnimationMixer(corpo), acoes={}
    for(const m of MOVIMENTOS){const clipe=ator.animations.find(a=>a.name===m);if(!clipe)throw new Error('Falta o movimento '+m)
      const a=mixer.clipAction(clipe);a.play();a.setEffectiveWeight(0);acoes[m]=a}
    cenas[n]={cena,corpo,mixer,acoes,tampa:bau.scene.getObjectByName('chest_lid')}
    aviso.textContent=''
  }catch(e){
    console.warn('Versão '+(n+1),e);aviso.textContent='Esta versão não abriu. A outra continua funcionando.';repetir.hidden=false
    if(estado.escolha===n&&!estado.enviado)escolher(null)
  }
  sujo=true;atualizar()
}

// Em que trecho a cena está no instante t, e quanto do anterior ainda aparece na passagem.
function atuar(c,trechos,t,fixo){
  let inicio=0,i=0,de=LARGADA
  while(t>=inicio+trechos[i][1]){inicio+=trechos[i][1];de=trechos[i][2];i++}
  const mostrar=(k,quando,peso)=>{const [m,,,ritmo]=trechos[k],a=c.acoes[m],d=a.getClip().duration
    const uma=m==='Interact'||m==='Dodge_Backward';a.time=uma?Math.min(quando*ritmo,d-.001):quando*ritmo%d;a.setEffectiveWeight(peso)}
  for(const a of Object.values(c.acoes))a.setEffectiveWeight(0)
  const passou=t-inicio,peso=i?Math.min(1,passou/FUSAO):1
  if(peso<1&&trechos[i-1][0]!==trechos[i][0])mostrar(i-1,passou+trechos[i-1][1],1-peso)
  mostrar(i,passou,peso===1||trechos[i-1]?.[0]===trechos[i][0]?1:peso)
  c.mixer.update(0)
  if(fixo===undefined){const [,dur,ate]=trechos[i],f=dur===Infinity?1:passou/dur;c.corpo.position.z=de+(ate-de)*f}
  else c.corpo.position.z=fixo
}
const suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}

// Onde o ator está no instante t. A câmera usa a média de um trecho curto, para acompanhar sem trancos.
function lugar(trechos,t){let inicio=0,de=LARGADA
  for(const [,dur,ate] of trechos){if(t<inicio+dur)return dur===Infinity?ate:de+(ate-de)*Math.max(0,t-inicio)/dur;inicio+=dur;de=ate}}
function centro(n){if(estado.enviado)return NO_BAU
  let soma=0;for(let i=0;i<=8;i++)soma+=lugar(VERSOES[n].trechos,estado.t-.3+i*.075);return soma/9}
// O mesmo ângulo, a mesma distância e a mesma lente nos dois lados. Só o centro acompanha o ator de cada um.
function apontar(n){
  const d=7.9/estado.zoom,z=centro(n),plano=Math.cos(estado.altura)*d
  camera.position.set(Math.sin(estado.giro)*plano,ALVO+Math.sin(estado.altura)*d,z+Math.cos(estado.giro)*plano)
  camera.lookAt(0,ALVO,z);camera.updateMatrixWorld()
}

function desenhar(){
  const r=canvas.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||!h)return
  if(canvas.dataset.tam!==w+'x'+h){canvas.dataset.tam=w+'x'+h;render.setPixelRatio(Math.min(devicePixelRatio,2));render.setSize(w,h,false)}
  const meio=Math.floor(w/2),vaos=[[0,meio-1],[meio+1,w-meio-1]]
  camera.aspect=(meio-1)/h
  camera.fov=Math.min(62,2*Math.atan(Math.tan(17*Math.PI/180)*Math.max(1,.62/camera.aspect))*180/Math.PI);camera.updateProjectionMatrix()
  render.setScissorTest(false);render.setClearColor(0x171514,1);render.clear();render.setScissorTest(true)
  cenas.forEach((c,n)=>{
    if(!c)return
    const v=VERSOES[n]
    if(estado.enviado)atuar(c,n===estado.escolha?ESCOLHIDA:GUARDADA,estado.desde,NO_BAU)
    else atuar(c,v.trechos,estado.t)
    c.tampa.rotation.x=-1.65*(estado.enviado?1:suave((estado.t-v.abre)/.5))
    const [x,larg]=vaos[n];render.setViewport(x,0,larg,h);render.setScissor(x,0,larg,h)
    render.toneMappingExposure=estado.enviado&&n!==estado.escolha?.45:1
    apontar(n);render.render(c.cena,camera)
  })
}

let antes=0,quadros=[]
function quadro(agora){
  const dt=Math.min(.1,(agora-antes)/1000);antes=agora
  if(estado.rodando||estado.enviado){
    if(estado.enviado)estado.desde+=dt;else if(cenas.some(Boolean))estado.t+=dt
    sujo=true;quadros.push(dt);if(quadros.length>600)quadros.shift()
  }
  if(sujo){sujo=false;desenhar()}
  requestAnimationFrame(quadro)
}

function atualizar(){
  const {escolha,enviado}=estado
  nomes.forEach((b,n)=>{b.setAttribute('aria-pressed',n===escolha);b.disabled=enviado||!cenas[n]})
  lados.forEach((l,n)=>l.classList.toggle('escolhida',n===escolha))
  $('#pausar').textContent=estado.rodando?'Pausar':'Continuar'
  $('#pausar').disabled=$('#denovo').disabled=enviado
  $('#usar').hidden=enviado;$('#desfazer').hidden=!enviado;$('#usar').disabled=escolha===null
  const nome=n=>`versão ${n+1}, ${VERSOES[n].nome.toLowerCase()}`
  $('#recado').textContent=enviado?`A versão ${escolha+1} vai para o jogo. A ${2-escolha} fica guardada. Simulação: nenhum jogo mudou.`
    :escolha===null?'Veja as duas e toque na melhor.':`Você escolheu a ${nome(escolha)}.`
  sujo=true
}
function escolher(n){if(estado.enviado||(n!==null&&!cenas[n]))return;estado.escolha=n;atualizar()}

nomes.forEach((b,n)=>b.onclick=()=>escolher(n))
lados.forEach((l,n)=>l.querySelector('.repetir').onclick=()=>montar(n))
$('#denovo').onclick=()=>{estado.t=0;estado.rodando=true;atualizar()}
$('#pausar').onclick=()=>{estado.rodando=!estado.rodando;atualizar()}
$('#centro').onclick=()=>{Object.assign(estado,{giro:.1,altura:.48,zoom:1});sujo=true}
$('#usar').onclick=()=>{if(estado.escolha===null)return;estado.enviado=true;estado.desde=0;atualizar();$('#desfazer').focus({preventScroll:true})}
$('#desfazer').onclick=()=>{estado.enviado=false;atualizar();$('#usar').focus({preventScroll:true})}

// Um dedo gira as duas. Dois dedos aproximam. Toque curto escolhe.
const dedos=new Map();let toque=null,pinca=0
const distancia=()=>{const [a,b]=[...dedos.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);dedos.set(e.pointerId,{x:e.clientX,y:e.clientY})
  toque=dedos.size===1?{x:e.clientX,y:e.clientY,quando:performance.now()}:null;if(dedos.size===2)pinca=distancia()}
canvas.onpointermove=e=>{const p=dedos.get(e.pointerId);if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
  if(toque&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)>8)toque=null
  if(dedos.size===2){const d=distancia();estado.zoom=Math.max(.7,Math.min(2.6,estado.zoom*d/pinca));pinca=d}
  else if(dedos.size===1&&!toque){estado.giro-=dx*.01;estado.altura=Math.max(.05,Math.min(1.2,estado.altura+dy*.006))}
  sujo=true}
const soltar=e=>{dedos.delete(e.pointerId)
  if(e.type==='pointerup'&&toque&&performance.now()-toque.quando<500){const r=canvas.getBoundingClientRect();escolher(e.clientX-r.left<r.width/2?0:1)}
  toque=null;if(dedos.size===2)pinca=distancia()}
canvas.onpointerup=canvas.onpointercancel=soltar
canvas.addEventListener('wheel',e=>{e.preventDefault();estado.zoom=Math.max(.7,Math.min(2.6,estado.zoom*Math.exp(-e.deltaY*.001)));sujo=true},{passive:false})

// Como usar: abre sozinho na primeira vez e pelo botão.
const boneco=(x,cor,braco)=>`<g transform="translate(${x} 0)" fill="${cor}"><circle cx="0" cy="48" r="15"/><path d="M-17 70h34l5 42h-44z"/><path d="${braco}" stroke="${cor}" stroke-width="8" stroke-linecap="round" fill="none"/></g>`
const PARADO='M-15 74l-8 26M15 74l8 26',FESTA='M-15 74l-14-26M15 74l14-26',GUARDA='M-15 74l-4 26M15 74l-22 12'
const figura=m=>`<svg viewBox="0 0 300 150">${m}</svg>`
const TELAS=[
  ['Veja as duas atuando','As duas versões fazem a mesma cena ao mesmo tempo. A diferença está no jeito de cada uma.',
    figura(`<path d="M150 14v122" stroke="#8b8172" stroke-width="2"/>${boneco(75,'#171514',FESTA)}${boneco(225,'#171514',GUARDA)}`)],
  ['Gire e aproxime','Arraste um dedo para girar e use dois para aproximar. As duas acompanham juntas.',
    figura(`${boneco(150,'#171514',PARADO)}<path d="M80 118c20 24 120 24 140 0M80 118l2 16M80 118l16 2M220 118l-2 16M220 118l-16 2" stroke="#a83e2c" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)],
  ['Toque na melhor','Toque no personagem ou no nome dele. Quer ver outra vez? Use Rodar de novo.',
    figura(`<rect x="20" y="16" width="112" height="118" fill="#ffd36b"/>${boneco(76,'#171514',FESTA)}${boneco(225,'#8b8172',GUARDA)}`)],
  ['Use no jogo','A escolhida vai para o jogo e a outra continua guardada. Errou? Toque em Desfazer. Neste protótipo, nenhum jogo muda.',
    figura(`${boneco(76,'#171514',FESTA)}<path d="M124 82h42m-14-14l14 14-14 14" stroke="#a83e2c" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="190" y="26" width="62" height="104" rx="9" fill="#171514"/><rect x="197" y="38" width="48" height="76" fill="#ffd36b"/>`)]]
const guia=$('#guia');let tela=0,voltar=false
function mostrarTela(){const [t,x,f]=TELAS[tela];$('#guiaPasso').textContent=`${tela+1} de ${TELAS.length}`;$('#guiaTitulo').textContent=t;$('#guiaTexto').textContent=x
  $('#guiaFigura').innerHTML=f;$('#guiaSeguir').textContent=tela===TELAS.length-1?'Começar':'Próximo'}
function abrirGuia(){tela=0;mostrarTela();voltar=estado.rodando;estado.rodando=false;atualizar();guia.showModal();$('#guiaSeguir').focus()}
$('#ajuda').onclick=abrirGuia
$('#guiaPular').onclick=()=>guia.close()
$('#guiaSeguir').onclick=()=>{if(++tela<TELAS.length)mostrarTela();else guia.close()}
guia.onclose=()=>{try{localStorage.setItem('elenco-guia','visto')}catch(e){}estado.rodando=voltar;atualizar()}

try{
  render=new T.WebGLRenderer({canvas,antialias:true});render.outputColorSpace=T.SRGBColorSpace;render.autoClear=false
  render.toneMapping=1;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
  camera=new T.PerspectiveCamera(34,1,.1,60)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#recado').textContent='O 3D parou. Feche e abra de novo o Laboratório.'})
  new ResizeObserver(()=>{sujo=true}).observe(canvas)
  atualizar();montar(0);montar(1);requestAnimationFrame(t=>{antes=t;quadro(t)})
  let visto=null;try{visto=localStorage.getItem('elenco-guia')}catch(e){}
  if(!visto)abrirGuia()
}catch(e){console.warn(e);$('#recado').textContent='Este aparelho não conseguiu abrir o 3D. Tente no Safari atualizado.';nomes.forEach(b=>b.disabled=true)}
// Para os testes automáticos.
window.elenco={estado,cenas,FIM,ir(t){estado.rodando=false;estado.t=t;atualizar()},quadros:()=>quadros,
  // Distância do ator ao meio da tela dele: 0 é o centro, 1 é a borda.
  desvio(n){apontar(n);const p=new T.Vector3(0,ALVO,cenas[n].corpo.position.z).project(camera);return Math.max(Math.abs(p.x),Math.abs(p.y))}}
