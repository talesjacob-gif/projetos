// Teste de elenco: um personagem por vez, em tela cheia; a outra versão entra no mesmo lugar, na mesma pose e no mesmo instante.
// Demo. Usar no jogo é simulação: a escolha fica só neste aparelho e nenhum jogo muda.
import * as T from './vendor/three-teste.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],prende=(x,a,b)=>Math.max(a,Math.min(b,x)),COL='colecoes/'
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches
const e={par:['aventureiros/knight','aventureiros/knight#1'],ver:0,corte:.5,foco:'corpo',acao:'Parado',t:0,roda:!calmo,giro:0,altura:0,zoom:1,usado:null,papel:null,anterior:null,envio:false,falhou:''}
// Armas que cada um segura. O resto do equipamento vem junto no modelo e fica escondido.
const ARMAS=/^(?:[12]H_|Knife|Throwable|Spellbook|Mug|.*_Shield$)/,LEVA={knight:['1H_Sword','Round_Shield'],mage:['2H_Staff'],barbarian:['2H_Axe'],rogue:['Knife'],rogue_hooded:['Knife']}
const ACOES={Parado:'Idle',Andar:'Walking_A',Correr:'Running_A',Pular:'Jump_Full_Short',Festejar:'Cheer',Defender:'Blocking',Atacar:'1H_Melee_Attack_Chop',Sentar:'Sit_Floor_Idle'}
const palco=$('#palco'),area=$('#area'),teste=$('#teste');let sujo=true,atores=[null,null],catalogo=new Map(),vez=0,render,cam,cena,chao

const abertos=new Map(),arquivo=id=>{const a=id.split('#')[0];if(!abertos.has(a))abertos.set(a,new Promise((ok,nao)=>new T.GLTFLoader().load(COL+a+'.glb',ok,undefined,nao)).catch(x=>{abertos.delete(a);throw x}));return abertos.get(a)}
function azul(m){const i=m.map.image,k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,k.width,k.height),p=d.data
  for(let q=0;q<p.length;q+=4)if(p[q]>p[q+1]*1.6&&p[q]>p[q+2]*1.6){const v=p[q];p[q]=v*.18;p[q+1]=v*.5;p[q+2]=Math.min(255,v*1.05)}x.putImageData(d,0,0)
  const t=new T.CanvasTexture(k);t.colorSpace=m.map.colorSpace;t.flipY=m.map.flipY;const n=m.clone();n.map=t;return n}

// Qualquer personagem entra: mede o corpo, ajusta o tamanho, põe no centro e acha o rosto.
async function montar(id){
  const g=await arquivo(id),nome=id.split('/')[1].split('#')[0],variante=id.includes('#'),corpo=T.clone(g.scene),grupo=new T.Group(),humano=!id.startsWith('fauna/'),olhos=[]
  let novo=null;const sobra=[];corpo.traverse(o=>{if(ARMAS.test(o.name)&&!LEVA[nome]?.includes(o.name))sobra.push(o)});sobra.forEach(o=>o.removeFromParent())
  corpo.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;if(variante)o.material=novo??=azul(o.material);if(/olho|iris/.test(o.material.name))olhos.push(o)})
  const mixer=new T.AnimationMixer(corpo),acoes={};const poe=(k,c)=>{const q=g.animations.find(a=>a.name===c);if(q){const a=mixer.clipAction(q);a.play();a.setEffectiveWeight(0);acoes[k]=a}}
  if(humano)for(const [k,c] of Object.entries(ACOES))poe(k,c);else{poe('Parado',g.animations[0].name);poe('Gesto',g.animations.at(-1).name)}
  const cabeca=humano?corpo.getObjectByName('head'):null,testa=humano?null:corpo.getObjectByName('rig_cabeca'),a={id,humano,corpo,grupo,mixer,acoes,cabeca,testa,menor:variante,olhos,antes:null,agora:null,novo}
  acoes.Parado.setEffectiveWeight(1);mixer.update(0);if(variante)cabeca.scale.setScalar(.8);corpo.updateMatrixWorld(true)
  const cx=new T.Box3().setFromObject(corpo,true),tam=cx.getSize(new T.Vector3()),m=cx.getCenter(new T.Vector3())
  corpo.position.set(-m.x,-cx.min.y,-m.z);grupo.add(corpo);grupo.rotation.y=humano?-.12:Math.PI+.95 // os animais do pacote olham para trás, e de lado se lê melhor
  a.tam=tam;a.cabe=Math.min(2.05/tam.y,(humano?2.05:1.85)/Math.hypot(tam.x,tam.z*(humano?.4:1)));return a}
const familia=()=>atores.every(a=>!a||a.humano)
function medir(){ // Da mesma família, a escala é a mesma: a diferença de tamanho é de verdade.
  const s=familia()?Math.min(...atores.map(a=>a?.cabe??Infinity)):0;atores.forEach(a=>{if(a)a.grupo.scale.setScalar(s||a.cabe),a.s=s||a.cabe})}
const v3=new T.Vector3(),caixa=new T.Box3()
function rosto(a,p){if(a.cabeca){a.cabeca.getWorldPosition(p);p.y+=.42*a.s;return .78*a.s}
  if(a.testa){caixa.setFromObject(a.testa).getCenter(p);return prende(caixa.getSize(v3).length()*.5,.16,.8)}
  if(a.olhos.length){caixa.makeEmpty();a.olhos.forEach(o=>caixa.expandByObject(o));caixa.getCenter(p);return prende(caixa.getSize(v3).length()*1.5,.24,.5)}
  p.set(0,a.tam.y*a.s*.55,0).addScaledVector(v3.set(0,0,-1).applyQuaternion(a.grupo.quaternion),a.tam.z*a.s*.3);return .6}

const livrar=a=>{if(!a)return;cena.remove(a.grupo);a.mixer.stopAllAction();a.mixer.uncacheRoot(a.corpo);a.corpo.traverse(o=>o.skeleton?.dispose());a.novo?.map.dispose();a.novo?.dispose()}
// Se um não abre, o outro continua funcionando.
async function chamar(par){
  const minha=++vez,aviso=$('#aviso');aviso.className='';aviso.textContent='Chamando os atores…'
  const r=await Promise.allSettled(par.map(montar));if(minha!==vez)return
  atores.forEach(livrar);e.par=par;atores=r.map(x=>{if(x.reason)console.warn(x.reason);return x.value??null});atores.forEach(a=>{if(a)cena.add(a.grupo)});medir()
  for(const [id,g] of abertos)if(!par.some(p=>p.split('#')[0]===id)){abertos.delete(id);g.then(x=>x.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material)){m.map?.dispose();m.dispose()}}})).catch(()=>{})}
  buscarSons();const foi=atores.findIndex(a=>!a),tem=atores.some(Boolean);aviso.textContent='';mirando=null
  if(tem){if(foi>=0)e.ver=1-foi;if(!acoesDoPar().some(([k])=>k===e.acao))e.acao='Parado'}
  if(foi>=0){aviso.className=tem?'parte':'';avisar(tem?`A ${foi+1}, ${item(par[foi]).nome}, não abriu. A ${2-foi} continua funcionando.`:'Nenhum dos dois abriu. Confira a internet.',()=>chamar(par))}
  atualizar()}
function avisar(texto,denovo){const a=$('#aviso'),t=document.createElement('span');t.textContent=texto;a.replaceChildren(t);if(denovo){const b=document.createElement('button');b.textContent='Tentar de novo';b.onclick=denovo;a.append(b)}}
const item=id=>catalogo.get(id)??{nome:id}
function acoesDoPar(){if(familia())return Object.keys(ACOES).filter(k=>atores.every(a=>!a||a.acoes[k])).map(k=>[k,k])
  const g=[...new Set(e.par.map(p=>item(p).gesto))];return[['Parado','Parado'],['Gesto',g.length===1&&g[0]?g[0]:'Em ação']]}
function atuar(a){const quero=a.acoes[e.acao]??a.acoes[e.acao==='Gesto'?'Festejar':'Parado'];if(quero!==a.agora){a.antes=a.agora;a.agora=quero;a.mudou=performance.now()}
  const p=a.antes&&e.roda&&!calmo?prende((performance.now()-a.mudou)/220,0,1):1;for(const x of Object.values(a.acoes))x.setEffectiveWeight(0)
  if(p<1){a.antes.time=e.t%a.antes.getClip().duration;a.antes.setEffectiveWeight(1-p);sujo=true}else a.antes=null
  quero.time=e.t%quero.getClip().duration;quero.setEffectiveWeight(p);a.mixer.update(0);if(a.menor)a.cabeca.scale.setScalar(.8);a.grupo.updateMatrixWorld(true)}

let mirando=null;const alvo=new T.Vector3(),q0=new T.Vector3()
function mirar(dt){ // Para onde cada câmera olha. Da mesma família, as duas olham para o mesmo ponto.
  const pontos=atores.map(a=>{if(!a)return null;const p=new T.Vector3();let r;if(e.foco==='rosto')r=rosto(a,p);else{p.set(0,a.tam.y*a.s*.5,0);r=.97}return{p,r}})
  if(familia()&&pontos[0]&&pontos[1]){pontos[0].p.add(pontos[1].p).multiplyScalar(.5);pontos[1].p.copy(pontos[0].p);pontos[0].r=pontos[1].r=Math.max(pontos[0].r,pontos[1].r)}
  if(!mirando||calmo||!e.roda&&dt===null){mirando=pontos;return}
  const k=1-Math.exp(-(dt||.016)*9);pontos.forEach((n,i)=>{const m=mirando[i];if(!n)return;if(m.p.distanceTo(n.p)+Math.abs(m.r-n.r)>.002)sujo=true;m.p.lerp(n.p,k);m.r+=(n.r-m.r)*k})}
function camera(i,asp){const {p,r}=mirando[i],meia=Math.tan(cam.fov*Math.PI/360),d=Math.max(r*1.2/meia,r/(meia*asp))/e.zoom,a=prende(.13+e.altura,-.05,1.35),g=-e.giro
  cam.position.set(p.x+Math.sin(g)*Math.cos(a)*d,p.y+Math.sin(a)*d,p.z+Math.cos(g)*Math.cos(a)*d);cam.lookAt(p);cam.updateMatrixWorld()}
const cor=(c,x={})=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,toneMapped:false,...x}),CREME=0xf4e9d4
let SOMBRA,TINTA
function desenhar(dt){
  const w=area.clientWidth,h=area.clientHeight;if(!w||!h)return
  if(palco.dataset.tam!==w+'x'+h){palco.dataset.tam=w+'x'+h;render.setPixelRatio(Math.min(devicePixelRatio,2));render.setSize(w,h,false)}
  const forma=e.foco==='forma',meio=e.ver==='meio';render.setScissorTest(false);render.setClearColor(forma?CREME:0,forma?1:0);render.clear();if(!atores.some(Boolean))return
  atores.forEach(a=>{if(a)atuar(a)});mirar(dt);cam.aspect=w/h;cam.updateProjectionMatrix();chao.visible=!forma;render.shadowMap.enabled=!forma
  const um=i=>{atores.forEach((a,n)=>{if(a)a.grupo.visible=n===i});camera(i,w/h);render.render(cena,cam)}
  if(forma&&meio){for(const i of [0,1]){cena.overrideMaterial=TINTA[i];um(i)}}
  else if(meio){render.setScissorTest(true);const x=Math.round(w*e.corte);if(x>0){render.setScissor(0,0,x,h);um(0)}if(x<w){render.setScissor(x,0,w-x,h);um(1)}}
  else{cena.overrideMaterial=forma?SOMBRA:null;um(e.ver)}
  cena.overrideMaterial=null}
// Sons do personagem: fazem parte da versão. Os dois tocam juntos, e só se ouve quem está na tela; trocar de versão troca o som no mesmo instante.
const SONS={'aventureiros/knight':'cavaleiro','aventureiros/knight#1':'cavaleiro-azul'},PECAS=['passo-1','passo-2','pulo','queda','espada','escudo','armadura','voz-festa','voz-ataque','voz-pulo','voz-defesa']
// [instante na animação, som, de quantas em quantas voltas; 0 é só na primeira]. Os instantes foram medidos no pé e na mão do personagem.
const HORA={Andar:[[.08,'passo-1',1],[.61,'passo-2',1]],Correr:[[.12,'passo-1',1],[.52,'passo-2',1]],Pular:[[.27,'voz-pulo',2],[.29,'pulo',1],[.64,'queda',1]],Festejar:[[.06,'voz-festa',2],[.07,'armadura',1],[.83,'armadura',1]],
  Defender:[[0,'escudo',0],[.03,'voz-defesa',0]],Atacar:[[.5,'voz-ataque',2],[.52,'espada',1],[.63,'passo-1',1]],Sentar:[[0,'armadura',0]]}
const som={liga:true,ctx:null,geral:null,canal:[],caixas:new Map(),t:-1,acao:'',tocados:[],app:[]};try{som.liga=localStorage.getItem('elenco-som')!=='nao'}catch(x){}
// Sons do aplicativo: ficam só no Laboratório e não mudam com o personagem.
const DO_APP=['trocar-1','trocar-2','usar','desfazer']
function avisoSonoro(n){const c=som.ctx,b=som.caixas.get('aplicativo')?.[n];if(!som.liga||!c||!b)return;const ja=()=>{const f=c.createBufferSource();f.buffer=b;f.connect(som.geral);f.start();som.app.push(n)};c.state==='running'?ja():c.resume().then(ja).catch(()=>{})}
const ouvido=()=>e.ver==='meio'?(e.corte>=.5?0:1):e.ver // com a linha no meio, ouve-se o lado maior
function ligarSom(){ // O iPhone só libera o som depois de um toque.
  try{if(!som.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;som.ctx=new C();const c=som.ctx.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=4;som.geral=som.ctx.createGain();som.geral.gain.value=som.liga?1:0;som.geral.connect(c).connect(som.ctx.destination)
      som.canal=[0,1].map(i=>{const g=som.ctx.createGain();g.gain.value=ouvido()===i?1:0;g.connect(som.geral);return g})}
    if(som.ctx.state!=='running'&&!document.hidden)som.ctx.resume().catch(()=>{});buscarSons()}catch(x){console.warn(x)}}
function buscarSons(){if(som.ctx)for(const pasta of ['aplicativo',...e.par.map(id=>SONS[id])]){if(!pasta||som.caixas.has(pasta))continue;const caixa={};som.caixas.set(pasta,caixa)
  Promise.all((pasta==='aplicativo'?DO_APP:PECAS).map(async n=>{const r=await fetch(`sons/${pasta}/${n}.wav`);if(!r.ok)throw Error(n);const b=await r.arrayBuffer();caixa[n]=await new Promise((ok,nao)=>som.ctx.decodeAudioData(b,ok,nao))})).catch(x=>{console.warn('som',x);som.caixas.delete(pasta)})}}
function mixar(){if(!som.ctx)return;const t=som.ctx.currentTime;som.geral.gain.setTargetAtTime(som.liga?1:0,t,.008);som.canal.forEach((g,i)=>g.gain.setTargetAtTime(ouvido()===i?1:0,t,.008))}
function soar(){
  if(som.acao!==e.acao||e.t<som.t){som.acao=e.acao;som.t=e.t>.12?e.t:-1} // ação nova começa do zero; Desfazer continua de onde estava
  const de=som.t;som.t=e.t;if(!som.liga||som.ctx?.state!=='running')return
  atores.forEach((a,i)=>{const caixa=som.caixas.get(SONS[a?.id]),d=a?.acoes[e.acao]?.getClip().duration;if(!caixa||!d)return
    for(const [q,n,cada] of HORA[e.acao]??[]){const k=Math.floor((e.t-q)/d);if(k<0||k<=Math.floor((de-q)/d)&&de>=0||(cada?k%cada:k)||!caixa[n])continue
      const f=som.ctx.createBufferSource();f.buffer=caixa[n];f.connect(som.canal[i]);f.start();som.tocados.push([i,n,+e.t.toFixed(3),q+k*d]);if(som.tocados.length>200)som.tocados.shift()}})}
for(const g of ['pointerup','click','keydown'])document.addEventListener(g,ligarSom,true)
document.addEventListener('visibilitychange',()=>{if(som.ctx)(document.hidden?som.ctx.suspend():som.ctx.resume()).catch(()=>{})})

let antes=0;const quadros=[]
function quadro(agora){const dt=Math.min(.1,(agora-antes)/1000);antes=agora;if(e.roda&&atores.some(Boolean)&&$('#escolha').hidden){e.t+=dt;soar();sujo=true;quadros.push(dt);if(quadros.length>300)quadros.shift()}if(sujo){sujo=false;desenhar(dt)}requestAnimationFrame(quadro)}

const ALTO='<svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>',COM=ALTO+'<path d="M17 8.5q3 3.5 0 7M20.5 5.5q5.5 6.5 0 13"/></svg>',SEM=ALTO+'<path d="M17.5 9l6 6M23.5 9l-6 6"/></svg>'
const PAUSA='<svg width="22" height="24" viewBox="0 0 20 24" fill="currentColor"><path d="M4 4h4.4v16H4zM11.6 4H16v16h-4.4z"/></svg>',TOCA='<svg width="22" height="24" viewBox="0 0 20 24" fill="currentColor"><path d="M4 3l14 9-14 9z"/></svg>'
function atualizar(){
  const forma=e.foco==='forma',meio=e.ver==='meio',u=e.usado,nome=i=>item(e.par[i]).nome;teste.classList.toggle('forma',forma);teste.classList.toggle('usado',!!u)
  $('#titulo').textContent=u?'Ficou com o papel':'Teste de elenco';$('#usar').hidden=!!u;$('#depois').hidden=!u;const ja=!meio&&!u&&e.papel?.id===e.par[e.ver];$('#usar').disabled=meio||!atores[e.ver]||e.envio;$('#usar').classList.toggle('ja',ja);$('#usar').textContent=e.envio?'Enviando…':meio?'Toque em 1 ou 2 para usar':e.falhou?'Tentar de novo':ja?'Já no jogo. Desfazer':`Usar a ${e.ver+1} no jogo`;$('#desfazer').disabled=$('#novo').disabled=e.envio;$('#desfazer').textContent=e.envio?'Enviando…':'Desfazer'
  $$('#focos [data-foco]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.foco===e.foco))
  $$('#quem button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ver===String(e.ver)));$$('#quem span').forEach((s,i)=>{s.textContent=nome(i);const no=e.papel?.id===e.par[i];s.parentNode.classList.toggle('papel',no);s.parentNode.setAttribute('aria-label',`Versão ${i+1}, ${nome(i)}${no?', já no jogo':''}`)})
  $('#pausa').innerHTML=e.roda?PAUSA:TOCA;$('#pausa').setAttribute('aria-label',e.roda?'Pausar':'Continuar');const tem=e.par.some((p,i)=>SONS[p]&&atores[i]);$('#som').innerHTML=som.liga?COM:SEM;$('#som').setAttribute('aria-label',som.liga?'Desligar som':'Ligar som');mixar();$('#corte').hidden=!meio||forma;$('#corte').style.left=e.corte*100+'%';$('#corte').setAttribute('aria-valuenow',Math.round(e.corte*100))
  $('#centro').hidden=!(e.giro||e.altura||e.zoom!==1);$$('#quem button').forEach(b=>b.disabled=b.dataset.ver==='meio'?!atores.every(Boolean):!atores[b.dataset.ver])
  $('#dica').classList.toggle('falha',!!e.falhou);$('#dica').textContent=e.falhou?`Não deu para ${e.falhou==='usar'?'mandar para o jogo':'desfazer'}. Confira a internet e toque de novo.`:u?`A versão ${e.ver+1}, ${nome(e.ver)}, vai para o jogo${e.anterior?` no lugar de ${item(e.anterior.id).nome}`:''}. A ${2-e.ver} fica guardada. Simulação: nenhum jogo mudou.`:!atores.every(Boolean)?'':!meio?tem?'Toque no personagem para trocar.':'Toque para trocar. Ainda sem som próprio.':forma?'Laranja: só na 1. Azul: só na 2. Escuro: igual.':'Arraste a linha para comparar.'
  if(atores.some(Boolean)){const l=acoesDoPar(),k=l.join();if($('#acoes').dataset.k!==k){$('#acoes').dataset.k=k;$('#acoes').innerHTML=l.map(([a,n])=>`<button data-a="${a}">${n}</button>`).join('')}}
  $$('#acoes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===e.acao));guardar();sujo=true}
$('#focos').onclick=v=>{const f=v.target.closest('[data-foco]')?.dataset.foco;if(f){e.foco=f;e.zoom=1;atualizar()}}
$('#acoes').onclick=v=>{const b=v.target.closest('button');if(b){e.acao=b.dataset.a;e.t=0;b.scrollIntoView({inline:'center',block:'nearest'});atualizar()}}
$('#quem').onclick=v=>{const q=v.target.closest('button')?.dataset.ver;if(q)mostrar(q==='meio'?q:+q)}
$('#som').onclick=()=>{som.liga=!som.liga;try{localStorage.setItem('elenco-som',som.liga?'sim':'nao')}catch(x){}atualizar()}
$('#pausa').onclick=()=>{e.roda=!e.roda;atualizar()};$('#centro').onclick=()=>{Object.assign(e,{giro:0,altura:0,zoom:1});atualizar()}

function mostrar(v){if(v===e.ver)return;e.ver=v;e.falhou='';avisoSonoro(v===0?'trocar-1':'trocar-2');atualizar()}
// Usar no jogo: só confirma depois da resposta. Na demo, a resposta é a do endereço do Laboratório; no Painel, será a do GitHub.
async function enviar(oque){if(e.envio)return false;e.envio=true;e.falhou='';teste.inert=true;atualizar();const corta=new AbortController(),q=setTimeout(()=>corta.abort(),8000);let foi=false
  try{foi=(await fetch(COL+'catalogo.json',{method:'HEAD',cache:'no-store',signal:corta.signal})).ok}catch(x){console.warn(x)}
  clearTimeout(q);e.envio=false;teste.inert=false;if(!foi){e.falhou=oque;atualizar();$(e.usado?'#desfazer':'#usar').focus({preventScroll:true})}return foi}
// Um papel por jogo: quem entra toma o lugar, e Desfazer devolve a quem estava. Quem ficou com o papel comemora.
async function usar(){if(!await enviar('usar'))return;const {foco,acao,t,roda,giro,altura,zoom}=e;e.anterior=e.papel;e.papel={id:e.par[e.ver],quando:new Date().toISOString()};e.usado={foco,acao,t,roda,giro,altura,zoom}
  Object.assign(e,{foco:'corpo',acao:atores[e.ver].humano?'Festejar':'Gesto',t:0,roda:!calmo,giro:0,altura:0,zoom:1});avisoSonoro('usar');atualizar();$('#desfazer').focus({preventScroll:true})}
async function desfazer(){if(!await enviar('desfazer'))return;Object.assign(e,e.usado,{usado:null,papel:e.anterior,anterior:null});avisoSonoro('desfazer');atualizar();$('#usar').focus({preventScroll:true})}
$('#usar').onclick=()=>e.falhou==='desfazer'||!e.falhou&&e.papel?.id===e.par[e.ver]?desfazer():usar();$('#desfazer').onclick=desfazer
$('#novo').onclick=()=>{Object.assign(e,e.usado,{usado:null,falhou:''});atualizar();$('#elenco').onclick()} // a escolha continua valendo

const dedos=new Map();let toque=null,pinca=0;const vao=()=>{const [a,b]=[...dedos.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
palco.onpointerdown=v=>{palco.setPointerCapture(v.pointerId);dedos.set(v.pointerId,{x:v.clientX,y:v.clientY});toque=dedos.size===1?{x:v.clientX,y:v.clientY,q:performance.now()}:null;if(dedos.size===2)pinca=vao()}
palco.onpointermove=v=>{const p=dedos.get(v.pointerId);if(!p)return;const dx=v.clientX-p.x,dy=v.clientY-p.y;p.x=v.clientX;p.y=v.clientY;if(toque&&Math.hypot(v.clientX-toque.x,v.clientY-toque.y)>8)toque=null
  if(dedos.size===2){const d=vao();e.zoom=prende(e.zoom*d/pinca,.6,4);pinca=d;atualizar()}else if(dedos.size===1&&!toque){e.giro+=dx*.01;e.altura=prende(e.altura+dy*.006,-.18,1.22);atualizar()}}
palco.onpointerup=palco.onpointercancel=v=>{dedos.delete(v.pointerId);if(v.type==='pointerup'&&toque&&performance.now()-toque.q<500&&e.ver!=='meio'&&!e.usado&&atores[1-e.ver])mostrar(1-e.ver);toque=null;if(dedos.size===2)pinca=vao()}
palco.addEventListener('wheel',v=>{v.preventDefault();e.zoom=prende(e.zoom*Math.exp(-v.deltaY*.001),.6,4);atualizar()},{passive:false})
const corte=$('#corte');corte.onpointerdown=v=>corte.setPointerCapture(v.pointerId);corte.onpointermove=v=>{if(!corte.hasPointerCapture(v.pointerId))return;const r=area.getBoundingClientRect();e.corte=prende((v.clientX-r.left)/r.width,.04,.96);atualizar()}
corte.onkeydown=v=>{const d={ArrowLeft:-.05,ArrowRight:.05}[v.key];if(d){e.corte=prende(e.corte+d,.04,.96);atualizar()}}

// O teste fica guardado no aparelho: fechar e abrir continua de onde estava.
const GUARDA='elenco-demo',LEMBRA=['par','ver','corte','foco','acao','usado','papel','anterior'];let guardado='',lido=false
function guardar(){if(!lido)return;const t=JSON.stringify(Object.fromEntries(LEMBRA.map(k=>[k,e[k]])));if(t!==guardado)try{localStorage.setItem(GUARDA,guardado=t)}catch(x){}}
function lembrar(){lido=true;try{const g=JSON.parse(localStorage.getItem(GUARDA));if(!g||!Array.isArray(g.par)||g.par.length!==2||g.par[0]===g.par[1]||!g.par.every(p=>catalogo.has(p)))return
  const quem=p=>p&&catalogo.has(p.id)?{id:p.id,quando:String(p.quando)}:null;e.par=g.par;if([0,1,'meio'].includes(g.ver))e.ver=g.ver;if(g.corte>=.04&&g.corte<=.96)e.corte=g.corte;if(['corpo','rosto','forma'].includes(g.foco))e.foco=g.foco
  if(g.acao in ACOES||g.acao==='Gesto')e.acao=g.acao;e.papel=quem(g.papel);e.anterior=quem(g.anterior)
  const u=g.usado;if(u&&e.papel&&e.papel.id===e.par[e.ver])e.usado={foco:['rosto','forma'].includes(u.foco)?u.foco:'corpo',acao:u.acao in ACOES||u.acao==='Gesto'?u.acao:'Parado',t:+u.t||0,roda:!calmo&&u.roda!==false,giro:+u.giro||0,altura:+u.altura||0,zoom:prende(+u.zoom||1,.6,4)}
}catch(x){console.warn(x)}}

// Escolha: todos os personagens 3D com movimento que o Estúdio já tem.
let marcados=[],tipo='Todos';const liso=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function listar(){const b=liso($('#busca').value.trim()),l=[...catalogo.values()].filter(i=>(tipo==='Todos'||i.tipo===tipo)&&(!b||liso(i.nome).includes(b)))
  $('#lista').innerHTML=l.map(i=>`<button data-id="${i.id}" class="${i.id.includes('#')?'v1':''}"><img loading="lazy" alt="" width="92" height="92" src="${COL}${i.previa}"><span>${i.nome}</span></button>`).join('')||'<p>Ninguém com esse nome.</p>';marcar()}
function marcar(){$$('#lista button').forEach(b=>{const n=marcados.indexOf(b.dataset.id);b.setAttribute('aria-pressed',n>=0);b.querySelector('u')?.remove();if(n>=0)b.insertAdjacentHTML('afterbegin',`<u>${n+1}</u>`)})
  const c=$('#comparar'),q=marcados.filter(Boolean);c.disabled=q.length<2;c.textContent=q.length<2?`Escolha ${q.length?'mais um':'dois'}`:`Comparar ${item(marcados[0]).nome} e ${item(marcados[1]).nome}`}
$('#elenco').onclick=()=>{marcados=[...e.par];$('#busca').value='';tipo='Todos';tipos();listar();$('#escolha').hidden=false;teste.inert=true;$('#volta').focus()}
const fechar=()=>{$('#escolha').hidden=true;teste.inert=false;$('#elenco').focus();sujo=true};$('#volta').onclick=fechar;$('#escolha').onkeydown=v=>{if(v.key==='Escape')fechar()}
$('#lista').onclick=v=>{const id=v.target.closest('button')?.dataset.id;if(!id)return;const n=marcados.indexOf(id);if(n>=0)marcados[n]=null;else{const livre=[0,1].find(i=>!marcados[i]);marcados[livre??1]=id}marcar()}
$('#busca').oninput=()=>{listar();$('#lista').scrollTop=0};const tipos=()=>{$('#tipos').innerHTML=['Todos',...new Set([...catalogo.values()].map(i=>i.tipo))].map(t=>`<button aria-pressed="${t===tipo}">${t}</button>`).join('')}
$('#tipos').onclick=v=>{const b=v.target.closest('button');if(b){tipo=b.textContent;$$('#tipos button').forEach(x=>x.setAttribute('aria-pressed',x===b));listar();$('#lista').scrollTop=0}}
$('#comparar').onclick=()=>{fechar();Object.assign(e,{ver:0,falhou:'',giro:0,altura:0,zoom:1,t:0});chamar([...marcados])}

// A lista de personagens vem do catálogo das coleções.
async function comecar(){$('#aviso').className='';$('#aviso').textContent='Chamando os atores…'
  try{const c=await (await fetch(COL+'catalogo.json')).json(),por=(p,i,x={})=>{const id=p+'/'+i.id+(x.v??'');catalogo.set(id,{id,nome:x.nome??i.nome,tipo:i.tipo,gesto:i.gesto,previa:`${p}/previas/${i.id}.webp`})}
    for(const p of ['aventureiros','esqueletos','fauna'])for(const i of c[p].itens)if(i.clipes){por(p,i);if(i.id==='knight')por(p,i,{v:'#1',nome:'Cavaleiro azul'})}
  }catch(x){console.warn(x);return avisar('A lista de personagens não abriu. Confira a internet.',comecar)}
  lembrar();atualizar();return chamar(e.par)}

// Como usar: abre sozinho na primeira vez e pelo botão.
const A='#ff9a4d',B='#6f9bff',OURO='#ffc870',CREME2='#fff1da',cara=(x,y,c,bravo,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="34" ry="38" fill="${c}"/><circle cx="-12" cy="-4" r="5" fill="#1a0e06"/><circle cx="12" cy="-4" r="5" fill="#1a0e06"/><path d="${bravo?'M-11 15h22M-19-17l12 5M19-17l-12 5':'M-14 11q14 15 28 0'}" stroke="#1a0e06" stroke-width="4.5" stroke-linecap="round" fill="none"/></g>`
const dedo=(x,y)=>`<circle cx="${x}" cy="${y}" r="13" fill="${CREME2}" opacity=".92"/><circle cx="${x}" cy="${y}" r="21" fill="none" stroke="${CREME2}" stroke-width="3"/>`,traco=`fill="none" stroke="${OURO}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`
const fig=m=>`<svg viewBox="0 0 300 130">${m}</svg>`
const GUIA=[
  ['Escolha os dois','Em Trocar elenco, toque em quem vai fazer o teste. Podem ser duas versões do mesmo personagem ou dois bem diferentes.',fig(`<rect x="42" y="12" width="98" height="106" rx="10" fill="#3a2a22" stroke="${OURO}" stroke-width="4"/><rect x="160" y="12" width="98" height="106" rx="10" fill="#3a2a22" stroke="${OURO}" stroke-width="4"/>${cara(91,68,A)}${cara(209,68,B,1)}`)],
  ['Toque para trocar','Toque no personagem. O outro entra no mesmo lugar, na mesma pose, e o que mudou aparece na hora.',fig(`${cara(96,65,A)}${cara(204,65,B,1)}<path d="M137 55h26m-9-9l9 9-9 9M163 79h-26m9-9l-9 9 9 9" ${traco}/>${dedo(108,102)}`)],
  ['Arraste a linha','No botão do meio, aparece metade de cada um. Arraste a linha para comparar.',fig(`<clipPath id="ge"><path d="M0 0h150v130H0z"/></clipPath><clipPath id="gd"><path d="M150 0h150v130H150z"/></clipPath><g clip-path="url(#ge)">${cara(150,62,A,0,1.4)}</g><g clip-path="url(#gd)">${cara(150,66,B,1,1.15)}</g><path d="M150 4v122" ${traco}/><circle cx="150" cy="108" r="15" fill="${OURO}"/><path d="M108 108H84m9-9l-9 9 9 9M192 108h24m-9-9l9 9-9 9" ${traco}/>`)],
  ['Olhe de perto','Rosto e Forma levam a câmera ao que interessa. Arraste um dedo para girar e use dois para aproximar.',fig(`${cara(72,65,A,0,1.1)}<g transform="translate(160 65)"><ellipse rx="34" ry="38" fill="#14100f"/></g><path d="M205 92c14 20 60 20 74 0M205 92l1 14M205 92l14 1M279 92l-1 14M279 92l-14 1" ${traco}/>${cara(242,52,B,1,.85)}`)],
  ['Use no jogo','Quem você escolher vai para o jogo, e o outro continua guardado. Errou? Toque em Desfazer. Nesta demo, nenhum jogo muda.',fig(`${cara(82,65,A)}<path d="M134 65h38m-13-13l13 13-13 13" ${traco}/><rect x="196" y="8" width="64" height="114" rx="11" fill="#14100f"/><rect x="203" y="20" width="50" height="86" rx="3" fill="${OURO}"/>${cara(228,63,A,0,.55)}`)]]
const guia=$('#guia');let passo=0,rodava=false
function mostrarGuia(){const [t,x,f]=GUIA[passo];$('#guiaPasso').textContent=`${passo+1} de ${GUIA.length}`;$('#guiaTitulo').textContent=t;$('#guiaTexto').textContent=x;$('#guiaFigura').innerHTML=f;$('#guiaSeguir').textContent=passo===GUIA.length-1?'Começar':'Próximo'}
function abrirGuia(){passo=0;mostrarGuia();rodava=e.roda;e.roda=false;atualizar();guia.showModal();$('#guiaSeguir').focus()}
$('#ajuda').onclick=abrirGuia;$('#guiaPular').onclick=()=>guia.close();$('#guiaSeguir').onclick=()=>{if(++passo<GUIA.length)mostrarGuia();else guia.close()}
guia.onclose=()=>{try{localStorage.setItem('elenco-guia-2','visto')}catch(x){}e.roda=rodava;atualizar()}

try{
  render=new T.WebGLRenderer({canvas:palco,antialias:true,alpha:true,stencil:true});render.autoClear=false;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.15;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
  cam=new T.PerspectiveCamera(26,1,.05,80);cena=new T.Scene();cena.add(new T.HemisphereLight(0xfff3e0,0x6a4b3a,1.7))
  const l=new T.DirectionalLight(0xffe7c4,3.2);l.position.set(-3,6,6);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.02;l.shadow.radius=5;Object.assign(l.shadow.camera,{left:-2.6,right:2.6,top:2.8,bottom:-2.4,near:1,far:16});cena.add(l);const c=new T.DirectionalLight(0x9fb9ff,2);c.position.set(4,4,-5);cena.add(c)
  chao=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.34}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;cena.add(chao)
  SOMBRA=cor(0x241a14);TINTA=[0xff9a4d,0x6f9bff].map((x,i)=>cor(x,{blending:T.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthTest:false,depthWrite:false,stencilWrite:true,stencilRef:i+1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp})) // cada ponto da tela recebe a tinta de cada versão uma vez só
  new ResizeObserver(()=>{sujo=true}).observe(area);requestAnimationFrame(t=>{antes=t;quadro(t)})
  palco.addEventListener('webglcontextlost',v=>{v.preventDefault();avisar('O 3D parou. Abra o Laboratório de novo.',()=>location.reload())});palco.addEventListener('webglcontextrestored',()=>{$('#aviso').textContent='';sujo=true})
  atualizar();comecar();let visto=null;try{visto=localStorage.getItem('elenco-guia-2')}catch(x){}if(!visto)abrirGuia()
}catch(x){console.warn(x);avisar('Este aparelho não conseguiu abrir o 3D. Tente no Safari atualizado.')}
window.foco={e,som,rosto:i=>{const p=new T.Vector3(),r=rosto(atores[i],p);return[p.x,p.y,p.z,r]},quadros,chamar,atualizar,total:()=>catalogo.size,pronto:()=>atores.every(Boolean)&&!$('#aviso').textContent,ir(t){e.roda=false;e.t=t;mirando=null;atualizar()},atores:()=>atores}
