// Página de teste: os três caminhos fazendo a mesma cena, para o Tales ver em qual enxerga melhor.
// Trocar de caminho mantém o momento, o giro, a aproximação e a escolha.
import * as T from './three-caminhos.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const NOMES=['','Dois Refletores','Teatro de Papel','Lápis Vermelho'],LARGADA=-4.7,NO_BAU=-1.15,FUSAO=.22
// As mesmas atuações do protótipo: [movimento, duração, onde termina, ritmo].
const VERSOES=[{abre:2.2,trechos:[['Idle',.5,LARGADA,1],['Running_A',1.05,NO_BAU,.97],['Interact',1.3,NO_BAU,1],['Cheer',1.67,NO_BAU,1],['Idle',Infinity,NO_BAU,1]]},
  {abre:10.35,trechos:[['Idle',1.1,LARGADA,1],['Walking_C',4,-2.1,1.33],['Dodge_Backward',.4,-3,1],['Blocking',1.9,-3,1],['Walking_A',2.3,NO_BAU,1.17],['Interact',1.3,NO_BAU,1],['Idle',Infinity,NO_BAU,1]]}]
const SOBRA=['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword']
const e={c:1,t:0,roda:!matchMedia('(prefers-reduced-motion: reduce)').matches,giro:0,altura:0,zoom:1,escolha:null}
const palco=$('#palco'),vagas=$$('.vaga'),tiras=$$('.tira');let sujo=true,atores=null,render,cam
const suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},prende=(x,a,b)=>Math.max(a,Math.min(b,x))

function lugar(trechos,t){let i=0,de=LARGADA;for(const [,d,ate] of trechos){if(t<i+d)return d===Infinity?ate:de+(ate-de)*Math.max(0,t-i)/d;i+=d;de=ate}}
const centro=(n,t)=>{let s=0;for(let i=0;i<=8;i++)s+=lugar(VERSOES[n].trechos,t-.3+i*.075);return s/9}
function atuar(n,t){
  const a=atores[n],tr=VERSOES[n].trechos;let ini=0,i=0;while(t>=ini+tr[i][1]){ini+=tr[i][1];i++}
  for(const x of Object.values(a.acoes))x.setEffectiveWeight(0)
  const mostra=(k,q,p)=>{const [m,,,r]=tr[k],x=a.acoes[m],d=x.getClip().duration;x.time=m==='Interact'||m==='Dodge_Backward'?Math.min(q*r,d-.001):q*r%d;x.setEffectiveWeight(p)}
  const q=t-ini,p=i?Math.min(1,q/FUSAO):1;if(p<1)mostra(i-1,q+tr[i-1][1],1-p);mostra(i,q,p)
  a.mixer.update(0);a.corpo.position.z=lugar(tr,t);a.tampa.rotation.x=-1.65*suave((t-VERSOES[n].abre)/.5)
}

const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let semente=7;const rnd=()=>(semente=semente*16807%2147483647)/2147483647
const piso=(cena,mat,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.receiveShadow=true;cena.add(m);return m}
const sombra=(l,lado,borda)=>{l.castShadow=true;l.shadow.mapSize.set(lado,lado);l.shadow.normalBias=.03;l.shadow.radius=3;if(borda)Object.assign(l.shadow.camera,{left:-borda,right:borda,top:borda,bottom:-borda,near:1,far:32})}

const montar={
1(){
  const s=new T.Scene();s.background=new T.Color(0x07060a);s.fog=new T.Fog(0x07060a,18,32)
  const tabua=tela(1024,1024,(x,W,H)=>{for(let i=0;i<16;i++){const q=.75+rnd()*.5;x.fillStyle=`rgb(${92*q|0},${64*q|0},${46*q|0})`;x.fillRect(i*64,0,62,H);x.globalAlpha=.16;for(let k=0;k<26;k++){x.fillStyle=rnd()>.5?'#20140c':'#a97e5c';x.fillRect(i*64+rnd()*60,rnd()*H,1.5,80+rnd()*340)}x.globalAlpha=1;x.fillStyle='#120b07';x.fillRect(i*64+62,0,2,H);x.fillRect(i*64,rnd()*H,62,3)}})
  tabua.wrapS=tabua.wrapT=T.RepeatWrapping;tabua.repeat.set(6,6);piso(s,new T.MeshStandardMaterial({map:tabua,roughness:.55}),56,56)
  const g=new T.PlaneGeometry(28,16,300,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*5.2)*.22+Math.sin(x*2.1+1)*.2)}g.computeVertexNormals()
  const pano=new T.Mesh(g,new T.MeshStandardMaterial({color:0x6b1019,roughness:.85}));pano.position.set(0,8,-9);s.add(pano);s.add(new T.HemisphereLight(0x5a6688,0x1a0d08,.45))
  const QUENTE=new T.Color(0xffd9a0),FRIO=new T.Color(0xa9c0ff)
  const luz=new T.SpotLight(0xffffff,7,0,.17,.55,0);sombra(luz,1024);luz.shadow.bias=-.0004;s.add(luz,luz.target);const perto=new T.PointLight(0xffffff,6,8,1.3);s.add(perto)
  const d=14.5,feixe=new T.Mesh(new T.ConeGeometry(Math.tan(.15)*d,d,64,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color()},k:{value:.5}},
    vertexShader:'varying vec3 n,v;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;a=uv.y;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform vec3 c;uniform float k;varying vec3 n,v;varying float a;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.7);gl_FragColor=vec4(c*f*k*(.18+.95*a*a),1.);}'}));s.add(feixe)
  // Um palco para cada lado da tela. O giro move a câmera: chão, baú e refletor ficam onde estão.
  return{cena:s,tom:T.ACESFilmicToneMapping,expo:1.25,vagas:()=>vagas,antes(n){
    const z=this.c=centro(n,e.t),l=n?1:-1,apagada=e.escolha!==null&&e.escolha!==n,cor=apagada?FRIO:QUENTE,de=new T.Vector3(l*2.4,12.5,z+8.8),para=new T.Vector3(0,0,z+.1)
    atores.forEach((a,i)=>a.pivo.visible=i===n);por(n,0,z,0,z)
    luz.position.copy(de);luz.target.position.copy(para);luz.color.copy(cor);luz.intensity=apagada?2.6:7;perto.color.copy(cor);perto.intensity=apagada?6:9
    feixe.position.copy(de).add(para).multiplyScalar(.5);feixe.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),de.clone().sub(para).normalize());feixe.material.uniforms.c.value.copy(cor);feixe.material.uniforms.k.value=apagada?.25:.45},
  olhar(n,asp){const d=14.5/e.zoom,a=prende(.24+e.altura,.08,1.1),g=-e.giro;cam.fov=Math.min(50,2*Math.atan(Math.max(1.28/14.5/asp,.155))*180/Math.PI)
    cam.position.set(Math.sin(g)*Math.cos(a)*d,1+Math.sin(a)*d,this.c+Math.cos(g)*Math.cos(a)*d);cam.lookAt(0,1,this.c)
    // Luz fraca que vem da câmera, para o personagem aparecer de qualquer ângulo.
    perto.position.set(Math.sin(g)*4.4,2,this.c+Math.cos(g)*4.4)}}
},
2(){
  const s=new T.Scene();s.background=new T.Color(0xf3e6cb)
  const grao=tela(512,512,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);for(let i=0;i<26000;i++){const q=205+rnd()*50|0;x.fillStyle=`rgba(${q},${q},${q-6},.5)`;x.fillRect(rnd()*W,rnd()*H,1+rnd()*3,1)}});grao.wrapS=grao.wrapT=T.RepeatWrapping;grao.repeat.set(.35,.35)
  const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1,map:grao,side:T.DoubleSide}),branco=mat(0xfff8ea)
  const folha=(f,cor,x,y,z,esp=.05,pai=s)=>{const m=new T.Mesh(new T.ExtrudeGeometry(f,{depth:esp,bevelEnabled:false,curveSegments:16}),[mat(cor),branco]);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;pai.add(m);return m}
  const pol=(...p)=>{const f=new T.Shape();p.forEach(([x,y],i)=>i?f.lineTo(x,y):f.moveTo(x,y));f.closePath();return f},roda=r=>{const f=new T.Shape();f.absarc(0,0,r,0,Math.PI*2);return f}
  s.add(new T.HemisphereLight(0xfffaf0,0xd9bd92,1.75));const sol=new T.DirectionalLight(0xfff0d0,2.5);sol.position.set(-3.2,4.6,13);sombra(sol,2048,7);s.add(sol);piso(s,mat(0xe9b44c),16,9)
  folha(pol([-9,-1],[9,-1],[9,7],[-9,7]),0x58b3b4,0,0,-4.6);folha(roda(.8),0xffe08a,2.35,2.75,-4.3)
  const nuvem=new T.Shape();nuvem.moveTo(-1,0);nuvem.absarc(-.75,.15,.3,Math.PI,Math.PI*.4,true);nuvem.absarc(-.15,.42,.42,Math.PI*.85,Math.PI*.15,true);nuvem.absarc(.55,.22,.34,Math.PI*.7,-.2,true);nuvem.closePath();folha(nuvem,0xfff8ea,-2.4,2.75,-3.9);folha(nuvem,0xfff8ea,1.1,2.1,-3.7)
  const morro=(a,b,c,d)=>{const f=new T.Shape();f.moveTo(-8,-1);f.lineTo(-8,a);f.bezierCurveTo(-3,b,-1,c,1,d);f.bezierCurveTo(3,a,4.5,b,8,c);f.lineTo(8,-1);f.closePath();return f};folha(morro(1.2,2.3,.5,1),0x2f8f8b,0,0,-3.3);folha(morro(.5,.6,1.7,.55),0x1f6f73,0,0,-2.7)
  const mata=new T.Shape();mata.moveTo(-1.6,-.2);mata.lineTo(.3,-.2);{let x=.3,y=-.2;for(let i=0;i<6;i++){const ny=-.2+(i+1)*.75,nx=.3-.12*i;mata.quadraticCurveTo(x+.55,(y+ny)/2,nx,ny);x=nx;y=ny}}mata.lineTo(-1.6,4.5);mata.closePath()
  for(const l of [-1,1])for(const [z,x,c] of [[-1.9,3.3,0x2a7d5f],[-.9,3.65,0x3d9a63]])folha(mata,c,l*x,0,z).scale.x=-l
  const boca=pol([-9,-1.2],[9,-1.2],[9,6],[-9,6]),v=new T.Path();v.moveTo(-2.95,0);v.lineTo(-2.95,2.6);v.bezierCurveTo(-2.8,3.15,-1.2,3.3,0,3.3);v.bezierCurveTo(1.2,3.3,2.8,3.15,2.95,2.6);v.lineTo(2.95,0);v.closePath();boca.holes.push(v);folha(boca,0xf6ead2,0,0,2.7,.09).castShadow=false
  const arco=new T.Shape();arco.moveTo(-2.95,0);arco.lineTo(-2.95,2.6);arco.bezierCurveTo(-2.8,3.15,-1.2,3.3,0,3.3);arco.bezierCurveTo(1.2,3.3,2.8,3.15,2.95,2.6);arco.lineTo(2.95,0);arco.lineTo(3.16,0);arco.lineTo(3.16,2.6);arco.bezierCurveTo(3,3.36,1.3,3.52,0,3.52);arco.bezierCurveTo(-1.3,3.52,-3,3.36,-3.16,2.6);arco.lineTo(-3.16,0);arco.closePath();folha(arco,0xdd4b35,0,0,2.9).castShadow=false
  const est=new T.Shape();for(let i=0;i<32;i++){const q=i/16*Math.PI,z=i%2?.3:.38;i?est.lineTo(Math.sin(q)*z,Math.cos(q)*z):est.moveTo(0,z)}est.closePath();folha(est,0xe9b44c,0,3.36,3).castShadow=false;folha(roda(.2),0xdd4b35,0,3.36,3.08)
  const cortinas=[-1,1].map(l=>{const g=new T.Group();for(let i=0;i<4;i++)folha(pol([0,-.02],[.42,-.02],[.36,3.4],[.02,3.4]),i%2?0xc93a2b:0xdd4b35,l<0?-i*.33:i*.33-.42,0,2.05+(i%2)*.13,.05,g).rotation.y=l*(i%2?.22:-.16);s.add(g);return{g,l}})
  const A=Math.PI*.25,X=1.35,Z=1.2
  return{cena:s,tom:T.NoToneMapping,expo:1,vagas:()=>vagas,antes(n){
    const c=centro(n,e.t),fecha=e.escolha!==null&&e.escolha!==n;cortinas.forEach(k=>k.g.position.x=k.l*(fecha?2.1:2.95))
    this.x=X+Math.sin(A)*c;this.z=Z+Math.cos(A)*c;atores.forEach((a,i)=>a.pivo.visible=i===n);por(n,this.x,this.z,A+e.giro,c)},
  olhar(n,asp){const a=prende(.09+e.altura,.02,.34),d=15.2/e.zoom,segue=prende(.45+(e.zoom-1)*1.4,.45,1);cam.fov=Math.max(15,2*Math.atan(2.55/15.2/asp)*180/Math.PI)
    const x=(this.x+.35)*segue,y=1.4-.2*prende(e.zoom-1,0,1);cam.position.set(x,y+Math.sin(a)*d,Math.cos(a)*d+(this.z*segue));cam.lookAt(x,y,this.z*segue)}}
},
3(){
  const s=new T.Scene();s.background=new T.Color(0xaeb0b0);s.fog=new T.Fog(0xaeb0b0,12,24);piso(s,new T.MeshStandardMaterial({color:0xa9abab,roughness:1}),80,80)
  s.add(new T.HemisphereLight(0xffffff,0x77797a,1.6));const l=new T.DirectionalLight(0xfff4e6,3.1);sombra(l,1024,4);s.add(l,l.target)
  const m={cena:s,tom:T.ACESFilmicToneMapping,expo:1.12,vagas:()=>vagas,antes(n){const c=this.c=centro(n,e.t);atores.forEach((a,i)=>a.pivo.visible=i===n);por(n,0,c,0,c);l.position.set(4,6,c+4);l.target.position.set(0,0,c)},
  olhar(n,asp){const a=prende(.46+e.altura,.05,1.2),d=7.4/e.zoom,g=.1-e.giro;cam.fov=Math.min(62,2*Math.atan(Math.tan(17*Math.PI/180)*Math.max(1,.52/asp))*180/Math.PI)
    cam.position.set(Math.sin(g)*Math.cos(a)*d,1+Math.sin(a)*d,this.c+Math.cos(g)*Math.cos(a)*d);cam.lookAt(0,1,this.c)}}
  m.fotos=()=>{ // Os quadros de antes e depois são fotos da própria cena.
    const g={...e};Object.assign(e,{giro:0,altura:0,zoom:1});tiras.forEach((t,n)=>{t.textContent='';[[1.1,3.2][n],[3.6,10.3][n]].forEach((q,i)=>{const c=document.createElement('canvas'),w=t.clientWidth-32;c.width=w*2;c.height=w*2.6;c.style.cssText=`height:${w*1.3}px;${i?'top':'bottom'}:calc(100% - ${i?'var(--b)':'var(--a)'})`;t.append(c)
      e.t=q;render.setPixelRatio(1);render.setSize(c.width,c.height,false);render.setScissorTest(false);render.setViewport(0,0,c.width,c.height);atuar(n,q);m.antes(n);cam.aspect=c.width/c.height;m.olhar(n,cam.aspect);cam.updateProjectionMatrix();render.render(s,cam);c.getContext('2d').drawImage(palco,0,0)})});Object.assign(e,g);palco.dataset.tam=''}
  return m}
}
const mundos={}
function por(n,x,z,giro,c){const a=atores[n];a.pivo.position.set(x,0,z);a.pivo.rotation.y=giro;a.dentro.position.z=-c}

function desenhar(){
  const base=palco.getBoundingClientRect(),w=Math.round(base.width),h=Math.round(base.height);if(!w||!h||!atores)return
  const m=mundos[e.c]??=montar[e.c]();if(atores[0].pivo.parent!==m.cena)m.cena.add(...atores.map(a=>a.pivo));atores.forEach(a=>a.pivo.visible=true)
  render.toneMapping=m.tom;render.toneMappingExposure=m.expo
  if(m.fotos&&m.feita!==w+'x'+h){m.feita=w+'x'+h;const r=vagas[0].getBoundingClientRect();document.body.style.setProperty('--a',r.top-base.top-10+'px');document.body.style.setProperty('--b',base.bottom-r.bottom-10+'px');m.fotos();atores.forEach(a=>a.pivo.visible=true)}
  if(palco.dataset.tam!==w+'x'+h){palco.dataset.tam=w+'x'+h;render.setPixelRatio(Math.min(devicePixelRatio,2));render.setSize(w,h,false)}
  render.setScissorTest(false);render.setClearColor(0,0);render.clear();render.setScissorTest(true);atuar(0,e.t);atuar(1,e.t)
  m.vagas().forEach((v,n)=>{const r=v.getBoundingClientRect(),x=r.left-base.left,y=base.bottom-r.bottom;m.antes(n);cam.aspect=r.width/r.height;m.olhar(n,cam.aspect);cam.updateProjectionMatrix()
    render.setViewport(x,y,r.width,r.height);render.setScissor(x,y,r.width,r.height);render.render(m.cena,cam)})
}
let antes=0;const quadros=[]
function quadro(agora){const dt=Math.min(.1,(agora-antes)/1000);antes=agora;if(e.roda&&atores){e.t+=dt;sujo=true;quadros.push(dt);if(quadros.length>300)quadros.shift()}if(sujo){sujo=false;desenhar()}requestAnimationFrame(quadro)}
function atualizar(){document.body.dataset.caminho=e.c;$('h1').textContent=NOMES[e.c];$$('nav button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===e.c));$('#pausar').textContent=e.roda?'Pausar':'Continuar'
  vagas.forEach((v,n)=>{v.classList.toggle('escolhida',e.escolha===n);v.classList.toggle('outra',e.escolha!==null&&e.escolha!==n)});sujo=true}
$$('nav button').forEach(b=>b.onclick=()=>{e.c=+b.dataset.c;atualizar()})
$('#denovo').onclick=()=>{e.t=0;e.roda=true;atualizar()};$('#pausar').onclick=()=>{e.roda=!e.roda;atualizar()};$('#centro').onclick=()=>{Object.assign(e,{giro:0,altura:0,zoom:1});sujo=true}

const dedos=new Map();let toque=null,pinca=0;const vao=()=>{const [a,b]=[...dedos.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
palco.onpointerdown=v=>{palco.setPointerCapture(v.pointerId);dedos.set(v.pointerId,{x:v.clientX,y:v.clientY});toque=dedos.size===1?{x:v.clientX,y:v.clientY,q:performance.now()}:null;if(dedos.size===2)pinca=vao()}
palco.onpointermove=v=>{const p=dedos.get(v.pointerId);if(!p)return;const dx=v.clientX-p.x,dy=v.clientY-p.y;p.x=v.clientX;p.y=v.clientY;if(toque&&Math.hypot(v.clientX-toque.x,v.clientY-toque.y)>8)toque=null
  if(dedos.size===2){const d=vao();e.zoom=prende(e.zoom*d/pinca,.8,2.4);pinca=d}else if(dedos.size===1&&!toque){e.giro+=dx*.01;e.altura=prende(e.altura+dy*.006,-.45,.75)}sujo=true}
palco.onpointerup=palco.onpointercancel=v=>{dedos.delete(v.pointerId);if(v.type==='pointerup'&&toque&&performance.now()-toque.q<500){const r=palco.getBoundingClientRect(),n=e.c===2?+(v.clientY-r.top>r.height/2):+(v.clientX-r.left>r.width/2);e.escolha=e.escolha===n?null:n;atualizar()}toque=null;if(dedos.size===2)pinca=vao()}
vagas.forEach(v=>v.insertAdjacentHTML('beforeend','<svg class="circulo" viewBox="0 0 200 340" preserveAspectRatio="none" fill="none" stroke="#d81f18" stroke-linecap="round" aria-hidden="true"><path stroke-width="7" d="M52 22C10 70 2 190 22 276c20 62 120 74 156 12 26-62 24-196-10-244C140 2 84 6 40 40"/><path stroke-width="4" d="M60 12C18 56 8 186 30 270c22 54 106 62 140 8 28-60 28-178-4-232"/></svg>'))

const abrir=u=>new Promise((a,b)=>new T.GLTFLoader().load(u,a,undefined,b))
async function comecar(){
  $('#aviso').textContent='Preparando os atores…'
  try{const [cav,bau]=await Promise.all([abrir('../colecoes/aventureiros/knight.glb'),abrir('../colecoes/masmorras/chest.glb'),document.fonts.load('20px F1').catch(()=>{})])
    atores=[0,1].map(()=>{const corpo=T.clone(cav.scene),b=bau.scene.clone(true),pivo=new T.Group(),dentro=new T.Group();corpo.traverse(o=>{if(SOBRA.includes(o.name))o.visible=false})
      for(const r of [corpo,b])r.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});b.rotation.y=Math.PI;b.scale.setScalar(.68);dentro.add(corpo,b);pivo.add(dentro)
      const mixer=new T.AnimationMixer(corpo),acoes={};for(const m of new Set(VERSOES.flatMap(v=>v.trechos.map(t=>t[0])))){const a=mixer.clipAction(cav.animations.find(x=>x.name===m));a.play();a.setEffectiveWeight(0);acoes[m]=a}
      return{pivo,dentro,corpo,mixer,acoes,tampa:b.getObjectByName('chest_lid')}});$('#aviso').textContent='';atualizar()
  }catch(x){console.warn(x);$('#aviso').textContent='Os atores não abriram. Confira a internet e abra a página de novo.'}
}
try{render=new T.WebGLRenderer({canvas:palco,antialias:true,alpha:true});render.autoClear=false;render.setClearColor(0,0);render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;cam=new T.PerspectiveCamera(30,1,.1,80)
  new ResizeObserver(()=>{sujo=true}).observe(palco);atualizar();comecar();requestAnimationFrame(t=>{antes=t;quadro(t)})}catch(x){console.warn(x);$('#aviso').textContent='Este aparelho não conseguiu abrir o 3D.'}
window.ver={e,quadros,pronto:()=>!!atores,ir(t){e.roda=false;e.t=t;atualizar()},bau:n=>{desenhar();const m=atores[n].dentro.children[1];m.updateWorldMatrix(true,false);return m.matrixWorld.elements.map(x=>+x.toFixed(4))}}
