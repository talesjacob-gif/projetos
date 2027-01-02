// Cenas dos três caminhos. Cada uma desenha em 3D o mesmo momento: a 1 comemora, a 2 levanta a guarda.
import * as T from './three.js'
const abrir=u=>new Promise((a,b)=>new T.GLTFLoader().load(u,a,undefined,b))
const [cav,bau]=await Promise.all([abrir('../../colecoes/aventureiros/knight.glb'),abrir('../../colecoes/masmorras/chest.glb')])
const SOBRA=['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword']
export function ator(clipe,t,z,aberto){
  const g=new T.Group(),c=T.clone(cav.scene),b=bau.scene.clone(true)
  c.traverse(o=>{if(SOBRA.includes(o.name))o.visible=false});for(const r of [c,b])r.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}})
  const m=new T.AnimationMixer(c),a=m.clipAction(cav.animations.find(x=>x.name===clipe));a.play();a.time=t;m.update(0)
  c.position.z=z;b.rotation.y=Math.PI;b.scale.setScalar(.68);b.getObjectByName('chest_lid').rotation.x=aberto?-1.65:0
  g.add(c,b);g.bau=b;g.corpo=c;return g}
export const POSES={corre:['Running_A',.5,-2.6,0],abre:['Interact',.7,-1.15,1],festa:['Cheer',.75,-1.15,1],anda:['Walking_C',.5,-3.2,0],guarda:['Blocking',.5,-3,0],abre2:['Interact',.6,-1.15,1]}
function pintor(w,h,alfa){const r=new T.WebGLRenderer({antialias:true,alpha:alfa,preserveDrawingBuffer:true});r.setPixelRatio(devicePixelRatio);r.setSize(w,h)
  r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;return r}
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let sem=7;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647

// 1. Dois Refletores
export function refletores(alvo,w,h){
  const r=pintor(w,h);r.toneMappingExposure=1.25;const s=new T.Scene();s.background=new T.Color(0x07060a);s.fog=new T.Fog(0x07060a,17,30)
  const cam=new T.PerspectiveCamera(33,w/h,.1,80);cam.position.set(0,5,14);cam.lookAt(0,1.9,-1)
  const tabua=tela(1024,1024,(x,W,H)=>{x.fillStyle='#5a4130';x.fillRect(0,0,W,H);for(let i=0;i<16;i++){const q=.75+rnd()*.5;x.fillStyle=`rgb(${92*q|0},${64*q|0},${46*q|0})`;x.fillRect(i*64,0,62,H);x.globalAlpha=.16;for(let k=0;k<26;k++){x.fillStyle=rnd()>.5?'#20140c':'#a97e5c';x.fillRect(i*64+rnd()*60,rnd()*H,1+rnd()*1.5,80+rnd()*340)}x.globalAlpha=1;x.fillStyle='#120b07';x.fillRect(i*64+62,0,2,H);x.fillRect(i*64,rnd()*H,62,3)}})
  tabua.wrapS=tabua.wrapT=T.RepeatWrapping;tabua.repeat.set(3,3)
  const chao=new T.Mesh(new T.PlaneGeometry(26,26),new T.MeshStandardMaterial({map:tabua,roughness:.55,metalness:.05}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;s.add(chao)
  const g=new T.PlaneGeometry(26,16,400,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*5.2)*.22+Math.sin(x*2.1+1)*.2)}g.computeVertexNormals()
  const pano=new T.Mesh(g,new T.MeshStandardMaterial({color:0x6b1019,roughness:.85}));pano.position.set(0,8,-7.5);pano.receiveShadow=true;s.add(pano)
  s.add(new T.HemisphereLight(0x5a6688,0x1a0d08,.42))
  const feixe=(x,cor,forca,ox)=>{const de=new T.Vector3(ox,12.5,7.5),para=new T.Vector3(x,0,-1.3)
    const l=new T.SpotLight(cor,forca,0,.185,.28,0);l.position.copy(de);l.target.position.copy(para);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0004;l.shadow.normalBias=.03;l.shadow.radius=3;s.add(l,l.target)
    const d=de.distanceTo(para),c=new T.Mesh(new T.ConeGeometry(Math.tan(.178)*d,d,96,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(cor)},k:{value:forca>4?.5:.3}},
      vertexShader:'varying vec3 n,v;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;a=uv.y;gl_Position=projectionMatrix*m;}',
      fragmentShader:'uniform vec3 c;uniform float k;varying vec3 n,v;varying float a;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.7);gl_FragColor=vec4(c*f*k*(.18+.95*a*a),1.);}'}))
    c.position.copy(de).add(para).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),de.clone().sub(para).normalize());s.add(c)}
  feixe(-1.16,0xffd9a0,7,-3.4);feixe(1.16,0xa9c0ff,2.9,3.4)
  const a=ator(...POSES.festa),b=ator(...POSES.guarda);a.position.x=-1.16;b.position.x=1.16;a.rotation.y=.1;b.rotation.y=-.1;s.add(a,b)
  for(const [x,c] of [[-1.16,0xffc27a],[1.16,0x7f95d8]]){const f=new T.PointLight(c,x<0?6:4.5,7,1.5);f.position.set(x,1.5,3.6);s.add(f)}
  // O nome de cada um é projetado no chão, como um recorte de luz.
  const nome=(n,t,x,cor,op)=>{const tx=tela(1024,512,(c)=>{c.fillStyle='#fff';c.textAlign='center';c.font='300px Refletor';c.fillText(n,512,250);c.font='215px Refletor';c.fillText(t,512,470)})
    const m=new T.Mesh(new T.PlaneGeometry(2.2,1.75),new T.MeshBasicMaterial({map:tx,transparent:true,color:cor,opacity:op,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.015,2.15);s.add(m)}
  nome('1','CORAJOSA',-1.16,0xffd08a,1);nome('2','DESCONFIADA',1.16,0x8fa6e6,.85)
  r.render(s,cam);alvo.append(r.domElement)
}

// 2. Teatro de Papel
export function papel(alvo,w,h,quem){
  const r=pintor(w,h);r.toneMapping=T.NoToneMapping;const s=new T.Scene();s.background=new T.Color(0xf3e6cb)
  const cam=new T.PerspectiveCamera(19.5,w/h,.1,80);cam.position.set(0,2.9,15.2);cam.lookAt(0,1.5,0)
  const grao=tela(512,512,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);for(let i=0;i<26000;i++){const q=205+rnd()*50|0;x.fillStyle=`rgba(${q},${q},${q-6},.5)`;x.fillRect(rnd()*W,rnd()*H,1+rnd()*3,1)}});grao.wrapS=grao.wrapT=T.RepeatWrapping;grao.repeat.set(.35,.35)
  const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1,map:grao,bumpMap:grao,bumpScale:.6})
  const branco=mat(0xfff8ea)
  const folha=(forma,cor,x,y,z,e=.05)=>{const m=new T.Mesh(new T.ExtrudeGeometry(forma,{depth:e,bevelEnabled:false,curveSegments:24}),[mat(cor),branco]);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;s.add(m);return m}
  const pol=(...p)=>{const f=new T.Shape();p.forEach(([x,y],i)=>i?f.lineTo(x,y):f.moveTo(x,y));return f}
  s.add(new T.HemisphereLight(0xfffaf0,0xd9bd92,1.75));const sol=new T.DirectionalLight(0xfff0d0,2.5);sol.position.set(-3.2,4.6,13);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-7,right:7,top:6,bottom:-4,near:1,far:30});sol.shadow.radius=5;sol.shadow.normalBias=.03;s.add(sol)
  const chao=new T.Mesh(new T.PlaneGeometry(14,9),mat(0xe9b44c));chao.rotation.x=-Math.PI/2;chao.position.z=-.5;chao.receiveShadow=true;s.add(chao)
  // Fundo: céu, sol, nuvens e morros, cada um numa folha.
  folha(pol([-7,-1],[7,-1],[7,7],[-7,7]),0x58b3b4,0,0,-4.6)
  const disco=new T.Shape();disco.absarc(0,0,.8,0,Math.PI*2);folha(disco,0xffe08a,2.35,2.75,-4.3)
  const nuvem=()=>{const f=new T.Shape();f.moveTo(-1,0);f.absarc(-.75,.15,.3,Math.PI,Math.PI*.4,true);f.absarc(-.15,.42,.42,Math.PI*.85,Math.PI*.15,true);f.absarc(.55,.22,.34,Math.PI*.7,-.2,true);f.lineTo(.85,0);f.closePath();return f}
  folha(nuvem(),0xfff8ea,-2.4,2.75,-3.9);folha(nuvem(),0xfff8ea,1.1,2.1,-3.7)
  const morro=(a,b,c,d)=>{const f=new T.Shape();f.moveTo(-6,-1);f.lineTo(-6,a);f.bezierCurveTo(-3,b,-1,c,1,d);f.bezierCurveTo(3,a,4.5,b,6,c);f.lineTo(6,-1);f.closePath();return f}
  folha(morro(1.2,2.3,.5,1),0x2f8f8b,0,0,-3.3);folha(morro(.5,.6,1.7,.55),0x1f6f73,0,0,-2.7)
  // Coxias de folhagem.
  const mata=()=>{const f=new T.Shape();f.moveTo(-1.6,-.2);f.lineTo(.3,-.2);const n=6;let x=.3,y=-.2;for(let i=0;i<n;i++){const ny=-.2+(i+1)*.75,nx=.3-.12*i;f.quadraticCurveTo(x+.55,(y+ny)/2,nx,ny);x=nx;y=ny}f.lineTo(-1.6,4.5);f.closePath();return f}
  for(const l of [-1,1])for(const [z,x,c] of [[-1.9,3.15,0x2a7d5f],[-.9,3.5,0x3d9a63]]){const m=folha(mata(),c,l*x,0,z);if(l>0)m.scale.x=-1;m.material=m.material.map(q=>{q=q.clone();q.side=T.DoubleSide;return q})}
  const a=ator(...POSES[quem?'guarda':'festa']);a.rotation.y=Math.PI*.25;a.position.set(quem?1.3:.75,0,quem?1:.75);a.scale.setScalar(1.12);s.add(a)
  // Boca de cena: uma peça só, com sanefa recortada.
  const B=new T.Shape();B.moveTo(-4.6,-1.2);B.lineTo(4.6,-1.2);B.lineTo(4.6,5);B.lineTo(-4.6,5);B.closePath();const v=new T.Path();v.moveTo(-2.85,0);v.lineTo(-2.85,2.5);v.bezierCurveTo(-2.7,3.05,-1.2,3.2,0,3.2);v.bezierCurveTo(1.2,3.2,2.7,3.05,2.85,2.5);v.lineTo(2.85,0);v.closePath();B.holes.push(v)
  folha(B,0xf6ead2,0,0,2.7,.09).castShadow=false
  // Cortinas em pregas de papel. Na que não foi escolhida, elas quase fecham.
  for(const l of [-1,1]){const n=quem?3:1;for(let i=0;i<n;i++){const f=new T.Shape();f.moveTo(0,-.02);f.lineTo(.42,-.02);f.lineTo(.36,3.3);f.lineTo(.02,3.3);f.closePath();const m=folha(f,i%2?0xc93a2b:0xdd4b35,l<0?-3.1+i*.33:3.1-.42-i*.33,0,2.05+(i%2)*.13);m.rotation.y=l*(i%2?.22:-.16)}}
  const faixa=new T.Shape();const cor=quem?0x1f6f73:0xdd4b35
  // Moldura: colunas, arco e medalhão, cada um numa folha.
  faixa.moveTo(-2.85,2.5);faixa.bezierCurveTo(-2.7,3.05,-1.2,3.2,0,3.2);faixa.bezierCurveTo(1.2,3.2,2.7,3.05,2.85,2.5);faixa.lineTo(3.05,2.5);faixa.bezierCurveTo(2.9,3.25,1.3,3.42,0,3.42);faixa.bezierCurveTo(-1.3,3.42,-2.9,3.25,-3.05,2.5);faixa.closePath();folha(faixa,cor,0,0,2.9)
  for(const l of [-1,1]){folha(pol([-.1,0],[.1,0],[.1,2.5],[-.1,2.5]),cor,l*2.96,0,2.9);folha(pol([-.19,0],[.19,0],[.19,.2],[-.19,.2]),0xe9b44c,l*2.96,0,2.98);folha(pol([-.19,0],[.19,0],[.19,.2],[-.19,.2]),0xe9b44c,l*2.96,2.4,2.98)}
  const est=new T.Shape();for(let i=0;i<32;i++){const q=i/32*Math.PI*2,z=i%2?.3:.38;i?est.lineTo(Math.sin(q)*z,Math.cos(q)*z):est.moveTo(0,z)}est.closePath();folha(est,0xe9b44c,0,3.25,3)
  const mio=new T.Shape();mio.absarc(0,0,.2,0,Math.PI*2);folha(mio,cor,0,3.25,3.08)
  r.render(s,cam);alvo.append(r.domElement)
}

// 3. Lápis Vermelho: os quadros do filme
export function quadro(alvo,w,h,pose,giro=.1){
  const r=pintor(w,h);r.toneMappingExposure=1.12;const s=new T.Scene();s.background=new T.Color(0xaeb0b0);s.fog=new T.Fog(0xaeb0b0,10,20)
  const a=ator(...POSES[pose]),z=a.corpo.position.z;s.add(a)
  const chao=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0xa9abab,roughness:1}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;s.add(chao)
  s.add(new T.HemisphereLight(0xffffff,0x77797a,1.6));const l=new T.DirectionalLight(0xfff4e6,3.1);l.position.set(4,6,z+4);l.target.position.set(0,0,z);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.03;l.shadow.radius=4;Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4});s.add(l,l.target)
  const cam=new T.PerspectiveCamera(30,w/h,.1,60);cam.position.set(Math.sin(giro)*7,3.9,z+Math.cos(giro)*7.6);cam.lookAt(0,.95,z+.25);r.render(s,cam);alvo.append(r.domElement)
}
