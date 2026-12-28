// Tela inicial: um espermatozoide nada para cima entre as pregas da tuba uterina.
// Tudo na mesma escala, 1 µm = K. Proporções do espermatozoide: cabeça de 4,5 × 3 µm e perto de 55 µm de flagelo.
// Os cílios batem para baixo, em direção ao útero; ele nada contra. O movimento está em câmera lenta.
import * as THREE from 'three';
import { V, sorteio } from './celulas.js';

const K = 0.05, PI2 = Math.PI * 2;
const COMUM = `
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float r2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// parede da tuba: a = ângulo a partir do fundo, y = altura ao longo do caminho. Ele passa no vão entre duas pregas.
vec3 parede(float a,float y){
  float torto=a+.10*sin(y*.55)+.05*sin(y*1.3+a*2.);
  float r=1.95-.72*smoothstep(.35,1.35,abs(torto))-.20*pow(.5+.5*cos(torto*7.+.5),2.)+(r2(vec2(a*2.,y*.9))-.5)*.34;
  return vec3(sin(a)*r+.16*sin(y*.4),y,-cos(a)*r);
}
vec3 normalDaParede(float a,float y){float e=.02;return normalize(cross(parede(a,y+e)-parede(a,y-e),parede(a+e,y)-parede(a-e,y)));}
const vec3 LUZ=vec3(-.36,.62,.70);
vec3 apagar(vec3 c,vec3 p){ // some no escuro com a distância e nas pontas do tubo
  float longe=smoothstep(8.4,2.4,length(p));return c*longe*longe;}
float beirada(float a){return smoothstep(1.7,1.0,abs(a));} // as bordas do recorte se perdem no preto`;

/** Parede e cílios. `passo` é o quanto já se andou no tubo. */
function tuba(uso) {
  const g = new THREE.Group(), s = sorteio(7), ALTO = 9, MEIO = 3.2, ABRE = 1.75;
  const plano = new THREE.PlaneGeometry(2 * ABRE, ALTO, 90, 66).translate(0, ALTO / 2 - MEIO, 0);
  const muro = new THREE.Mesh(plano, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: uso,
    vertexShader: `uniform float passo;varying vec3 n,v;varying vec2 q;${COMUM}
      void main(){q=vec2(position.x,position.y+passo);vec3 p=parede(q.x,q.y);n=normalMatrix*normalDaParede(q.x,q.y);p.y-=passo;
      vec4 m=modelViewMatrix*vec4(p,1.);v=m.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 n,v;varying vec2 q;${COMUM}
      // células lado a lado, em cúpula: a altura é a mistura suave das cúpulas vizinhas
      vec2 celula(vec2 x){vec2 i=floor(x),f=fract(x);float a=0.,t=0.;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec2 o=vec2(float(k),float(j)),c=o+vec2(h2(i+o),h2(i+o+31.))*.6+.2-f;float w=exp(-9.*dot(c,c));a+=w*w;t+=w;}return vec2(a/(t+1e-4),t);}
      void main(){
      vec2 x=vec2(q.x*3.6,q.y*2.1);x+=(r2(x*1.7)-.5)*.35;float e=.07,c=celula(x).x;
      float ax=(celula(x+vec2(e,0)).x-c)/e,ay=(celula(x+vec2(0,e)).x-c)/e;
      vec3 N=normalize(n);if(dot(N,v)>0.)N=-N;
      N=normalize(N-(vec3(1,0,0)*ax+vec3(0,1,0)*ay)*.42);
      vec3 L=normalize(LUZ),E=normalize(-v);float d=max(0.,dot(N,L)*.62+.38),br=pow(max(0.,dot(N,normalize(L+E))),30.);
      vec3 cor=mix(vec3(.30,.05,.055),vec3(.70,.25,.21),smoothstep(.1,.95,c));
      cor=cor*(d*d*.9+.04)+vec3(1.,.72,.62)*br*.12*c;cor*=beirada(q.x)*(.82+.36*r2(x*5.));
      gl_FragColor=vec4(apagar(cor,v),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  // cílios em tufos: uma célula tem, a vizinha pode não ter
  const TUFOS = 230, POR = 17, n = TUFOS * POR, lugar = new Float32Array(n * 4);
  for (let t = 0, i = 0; t < TUFOS; t++) {
    const a = (s() * 2 - 1) * ABRE * 0.95, y = s() * ALTO;
    for (let k = 0; k < POR; k++, i++) { const r = Math.sqrt(s()) * 0.17, w = s() * PI2; lugar.set([a + Math.cos(w) * r / 1.6, y + Math.sin(w) * r, 0.78 + s() * 0.4, s()], i * 4); }
  }
  const fita = new THREE.InstancedBufferGeometry(), f0 = new THREE.PlaneGeometry(2, 1, 1, 4).translate(0, 0.5, 0);
  fita.setIndex(f0.index); fita.setAttribute('position', f0.attributes.position);
  fita.setAttribute('lugar', new THREE.InstancedBufferAttribute(lugar, 4)); fita.instanceCount = n;
  const cilios = new THREE.Mesh(fita, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: uso,
    vertexShader: `uniform float passo,tempo;attribute vec4 lugar;varying float lado,h,sorte,some;varying vec3 v,n;${COMUM}
      void main(){some=beirada(lugar.x);
      float y=mod(lugar.y-passo,${ALTO.toFixed(1)})-${MEIO.toFixed(1)},Y=y+passo;vec3 b=parede(lugar.x,Y);b.y=y;vec3 N=normalDaParede(lugar.x,Y);if(dot(N,vec3(b.x,0.,b.z))>0.)N=-N;
      // batida: desce rápido e quase reto, volta devagar e dobrado; os vizinhos batem um depois do outro
      float f=fract(tempo*.55+Y*.38+lugar.x*.22+lugar.w*.05),vai=smoothstep(0.,.32,f)-smoothstep(.32,1.,f);h=position.y;
      float dobra=mix(-.55,1.05,vai),volta=(1.-step(f,.32))*sin((f-.32)/.68*3.1416);
      float ang=dobra*h+volta*1.0*(h*h-h*.4);vec3 baixo=normalize(vec3(0,-1,0)-N*dot(vec3(0,-1,0),N));
      vec3 dir=N*cos(ang)+baixo*sin(ang),p=b+dir*(h*lugar.z*.27);
      vec4 m=modelViewMatrix*vec4(p,1.);vec3 T=normalize((modelViewMatrix*vec4(dir,0.)).xyz),S=normalize(cross(T,m.xyz));
      lado=position.x;sorte=lugar.w;m.xyz+=S*lado*.0078*(1.-h*.45);v=m.xyz;n=normalize(cross(S,T));gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying float lado,h,sorte,some;varying vec3 v,n;${COMUM}
      void main(){if(some<sorte*.8+.1)discard;vec3 E=normalize(-v),N=normalize(n);if(dot(N,E)<0.)N=-N;vec3 S=normalize(cross(N,vec3(0,1,0))+vec3(1e-4,0,0));N=normalize(N*sqrt(max(0.,1.-lado*lado))+S*lado);
      float d=max(0.,dot(N,normalize(LUZ))*.45+.55);vec3 cor=mix(vec3(.52,.16,.13),vec3(.98,.74,.64),h*.8+sorte*.2)*(d*.62*(.45+.55*h))*some;
      gl_FragColor=vec4(apagar(cor,v),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  muro.frustumCulled = cilios.frustumCulled = false;
  g.add(muro, cilios); return g;
}

/** Corpo contínuo, de uma membrana só: cabeça achatada, colo, peça intermediária e cauda que afina. */
function nadador() {
  const LADOS = 16, aneis = [], CAB = 4.5, FIM = 55;
  for (let i = 0; i <= 26; i++) { // da ponta da cabeça ao colo
    const t = (1 - Math.cos((i / 26) * Math.PI)) / 2, o = Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), cola = THREE.MathUtils.smoothstep(t, 0.82, 1) * 0.42;
    aneis.push({ s: -CAB * (1 - t), l: Math.max(cola, 1.5 * o ** 0.92 * (1.06 - 0.2 * t)), e: Math.max(cola, o * (0.42 + 0.42 * THREE.MathUtils.smoothstep(t, 0.2, 0.75))) });
  }
  for (let i = 1; i <= 20; i++) { const s = i / 20 * 4.8, r = 0.36 + 0.13 * Math.sin(Math.min(1, s / 0.9) * Math.PI / 2) + 0.018 * Math.sin(s * 11); aneis.push({ s, l: r, e: r }); }
  for (let i = 1; i <= 110; i++) { const u = i / 110, s = 4.8 + u * (FIM - 4.8), r = Math.max(0.07, 0.3 * (1 - 0.62 * u) * (u > 0.93 ? 1 - (u - 0.93) * 8 : 1) + 0.16 * Math.exp(-u * 60)); aneis.push({ s, l: r, e: r }); }
  const n = aneis.length, pos = new Float32Array(n * LADOS * 3), idx = [], geo = new THREE.BufferGeometry();
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < LADOS; j++) { const a = i * LADOS + j, b = i * LADOS + (j + 1) % LADOS; idx.push(a, b, a + LADOS, b, b + LADOS, a + LADOS); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  geo.setAttribute('ao', new THREE.BufferAttribute(Float32Array.from({ length: n * LADOS }, (_, i) => aneis[Math.floor(i / LADOS)].s), 1)); // µm a partir do colo
  // quase transparente e esbranquiçado, com a borda marcada: a célula viva não tem as cores da ficha
  const mat = new THREE.MeshPhysicalMaterial({ color: '#93a7b3', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.5 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float beira=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
      float frente=smoothstep(-1.75,-2.05,vAo),nucleo=smoothstep(-.1,-.7,vAo)*(1.-frente),bainha=step(.7,vAo)*step(vAo,4.8);
      outgoingLight=outgoingLight*(.40+.12*frente-.10*nucleo+bainha*.07*sin(vAo*11.))+vec3(.62,.78,.94)*beira*.62+vec3(.04,.03,.03);
      #include <opaque_fragment>`);
  };
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false;
  const c = V(0, 0, 0), T = V(0, 0, 0), A = V(0, 0, 0), B = V(0, 0, 0), eixos = aneis.map(() => V(0, 0, 0)), COMPR = PI2 / 31;
  const amp = (s) => 0.55 + 4.3 * (s / FIM) ** 0.85, zero = aneis.findIndex((a) => a.s >= 0);
  /** Curva da cauda no instante `t`; a cabeça segue a direção do colo, por isso balança. */
  function mover(t) {
    const w = t * 5.2, onda = (s) => amp(s) * Math.sin(w - s * COMPR), fora = (s) => 0.28 * amp(s) * Math.cos(w - s * COMPR), x0 = onda(0) * 0.35, z0 = fora(0);
    eixos[zero].set(onda(0) - x0, 0, fora(0) - z0);
    for (let i = zero + 1; i < n; i++) { const a = aneis[i - 1].s, b = aneis[i].s, dx = onda(b) - onda(a), dz = fora(b) - fora(a), ds = b - a; eixos[i].copy(eixos[i - 1]).add(c.set(dx, -Math.sqrt(Math.max(ds * ds * 0.1, ds * ds - dx * dx - dz * dz)), dz)); }
    T.copy(eixos[zero]).sub(eixos[zero + 3]).normalize(); for (let i = 0; i < zero; i++) eixos[i].copy(eixos[zero]).addScaledVector(T, -aneis[i].s);
    for (let i = 0; i < n; i++) {
      T.copy(eixos[Math.max(0, i - 1)]).sub(eixos[Math.min(n - 1, i + 1)]).normalize(); B.crossVectors(T, A.set(1, 0, 0)).normalize(); A.crossVectors(B, T);
      for (let j = 0; j < LADOS; j++) { const q = j / LADOS * PI2; c.copy(eixos[i]).addScaledVector(A, Math.cos(q) * aneis[i].l).addScaledVector(B, Math.sin(q) * aneis[i].e).multiplyScalar(K); c.toArray(pos, (i * LADOS + j) * 3); }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    m.rotation.y = 0.35 + 0.75 * Math.sin(t * 0.42); // gira em torno do próprio eixo, para um lado e para o outro
  }
  mover(0.4); return { m, mover };
}

export function criarViagem() {
  const uso = { passo: { value: 0 }, tempo: { value: 0 } }, grupo = new THREE.Group(), { m, mover } = nadador();
  grupo.add(tuba(uso), m);
  // restos soltos no líquido, para se ver que ele avança
  const s = sorteio(5), N = 70, solto = Array.from({ length: N }, () => [(s() - 0.5) * 1.6, s() * 7, (s() - 0.6) * 2]), p = new Float32Array(N * 3), gp = new THREE.BufferGeometry();
  gp.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const po = new THREE.Points(gp, new THREE.PointsMaterial({ color: '#ffd9c8', size: 0.022, transparent: true, opacity: 0.4, depthWrite: false })); po.frustumCulled = false; grupo.add(po);
  const andar = (t) => {
    uso.passo.value = t * 0.5; uso.tempo.value = t; mover(t);
    solto.forEach(([x, y, z], i) => p.set([x + Math.sin(t * 0.3 + i) * 0.05, ((y - t * 0.62) % 7 + 7) % 7 - 2.8, z], i * 3)); gp.attributes.position.needsUpdate = true;
  };
  andar(0.4);
  let t0 = null;
  return { grupo, nadador: m, campo: 40, olho: V(0.25, -1.75, 2.75), alvo: V(0, -0.3, 0), animar(t) { t0 ??= t; andar(0.4 + t - t0); return true; } };
}
