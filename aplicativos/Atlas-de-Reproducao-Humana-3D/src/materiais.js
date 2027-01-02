import * as THREE from 'three';

// Ruído contínuo em 3D: dá textura de tecido sem precisar de imagem.
const RUIDO = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tec(vec3 p){return r3(p)*.62+r3(p*2.7+7.)*.38;}`;
// sorteio sem repetição visível, para superfícies grandes e planas
const RUIDO_AMPLO = RUIDO.replace(/float h3[^\n]*\n/, 'float h3(vec3 p){vec3 q=fract(p*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}\n')
  .replace(/float tec[^\n]*$/, 'float tec(vec3 p){p=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64)*p;return r3(p)*.5+r3(p.yzx*2.03+7.)*.3+r3(p.zxy*4.1+3.)*.2;}');

/** Janela que abre uma parede para mostrar o que está dentro. Vale no espaço de repouso da peça:
 *  `centro` e `meia` são a altura e a meia altura, `dir` é para onde ela abre, `cos` a largura, `abre` vai de 0 a 1. */
export const novaJanela = (centro, meia, cos = 0.3) => ({ centro: { value: centro }, meia: { value: meia }, dir: { value: new THREE.Vector2(0, 1) }, cos: { value: cos }, abre: { value: 0 } });
export const naJanela = (j, x, y, z) => j.abre.value > 0.5 && Math.abs(y - j.centro.value) < j.meia.value && (x * j.dir.value.x + z * j.dir.value.y) / (Math.hypot(x, z) || 1) > j.cos.value;
const JANELA = 'uniform float jCentro,jMeia,jCos,jAbre;uniform vec2 jDir;varying vec3 vRep;';
// a parede se desfaz aos poucos, em manchas, até a borda ficar limpa
const ABRIR = `if(jAbre>0.&&abs(vRep.y-jCentro)<jMeia&&dot(vRep.xz,jDir)>jCos*length(vRep.xz)&&tec(vRep/jMeia*9.)<jAbre*1.05)discard;`;
const ligarJanela = (u, j) => Object.assign(u, { jCentro: j.centro, jMeia: j.meia, jDir: j.dir, jCos: j.cos, jAbre: j.abre });

/** Corte: tira a metade do lado de `norma`, aos poucos. Em peças repetidas, some uma peça inteira de cada vez. */
export const novoCorte = () => ({ norma: { value: new THREE.Vector3(0, 0, 1) }, abre: { value: 0 } });
const CORTE = 'uniform vec3 cNorma;uniform float cAbre;varying vec3 vCor;';
const CORTAR = 'if(cAbre>0.&&dot(vCor,cNorma)>0.&&tec(vCor*7.)<cAbre*1.05)discard;';
const ligarCorte = (u, c) => Object.assign(u, { cNorma: c.norma, cAbre: c.abre });

/** Onde está a câmera: a página atualiza a cada quadro. */
export const olho = new THREE.Vector3(0, 0, 9);
const NA_FRENTE = 0.43; // cosseno do ângulo em que a peça já sumiu pela metade
const fC = new THREE.Vector3(), fI = new THREE.Vector3(), fM = new THREE.Matrix4();
/** A peça repetida sumiu por estar na frente? O toque passa por ela. */
export function sumiuNaFrente({ object: o, instanceId: i, point }) {
  fC.setFromMatrixPosition(o.matrixWorld);
  if (i === undefined) fI.copy(point); else { o.getMatrixAt(i, fM); fI.setFromMatrixPosition(fM).applyMatrix4(o.matrixWorld); }
  return fI.sub(fC).normalize().dot(fC.subVectors(olho, fC).normalize()) > NA_FRENTE;
}

/** Tecido: brilho úmido, manchas suaves e relevo fino. `escala` é a frequência da textura. */
export function tecido(cor, { escala = 9, relevo = 0.035, osso = false, janela = null, repouso = false, some = null, corte = null, amplo = false, fatia = false, frente = false } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: cor, roughness: osso ? 0.78 : 0.46, clearcoat: osso ? 0 : 0.4, clearcoatRoughness: 0.38,
    sheen: osso ? 0 : 0.35, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#fff'), 0.4), sheenRoughness: 0.5,
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uEscala = { value: escala };
    s.uniforms.uRelevo = { value: relevo };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLocal;uniform float uEscala,uRelevo;${amplo ? RUIDO_AMPLO : RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float mancha=tec(vLocal*uEscala);
        diffuseColor.rgb*=mix(vec3(.80,.70,.70),vec3(1.12,1.10,1.08),mancha);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 q=vLocal*uEscala*3.;float n0=tec(q);
        vec3 g=vec3(tec(q+vec3(.12,0,0))-n0,tec(q+vec3(0,.12,0))-n0,tec(q+vec3(0,0,.12))-n0)/.12;
        g=mat3(viewMatrix)*g;
        normal=normalize(normal-uRelevo*4.*(g-dot(g,normal)*normal));`);
  };
  if (janela || some) {
    const antes = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      antes(s);
      if (janela) {
        ligarJanela(s.uniforms, janela);
        s.vertexShader = s.vertexShader.replace('varying vec3 vLocal;', `varying vec3 vLocal,vRep;${repouso ? 'attribute vec3 repouso;' : ''}`)
          .replace('vLocal=position;', `vLocal=position;vRep=${repouso ? 'repouso' : 'position'};
          #ifdef USE_INSTANCING
          vRep=(instanceMatrix*vec4(vRep,1.)).xyz;vRep.xz-=instanceMatrix[3].xz;
          #endif`);
        s.fragmentShader = s.fragmentShader.replace('varying vec3 vLocal;', `varying vec3 vLocal;${JANELA}`)
          .replace('float mancha=', `${ABRIR}\nfloat mancha=`)
          // o avesso visto pelo corte ganha cor lisa: a peça parece maciça
          .replace('#include <opaque_fragment>', 'if(!gl_FrontFacing&&jAbre>0.)outgoingLight=diffuseColor.rgb*.62+totalEmissiveRadiance;\n#include <opaque_fragment>');
      } else {
        s.uniforms.uSome = some;
        s.fragmentShader = s.fragmentShader.replace('varying vec3 vLocal;', 'varying vec3 vLocal;uniform float uSome;')
          .replace('float mancha=', 'if(tec(vLocal*9.)<uSome*1.05)discard;\nfloat mancha=');
      }
    };
  }
  if (corte) {
    const antes = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      antes(s);
      ligarCorte(s.uniforms, corte);
      s.vertexShader = s.vertexShader.replace('varying vec3 vLocal;', 'varying vec3 vLocal,vCor;').replace('vLocal=position;', `vLocal=position;vCor=position;
        #ifdef USE_INSTANCING
        vCor=instanceMatrix[3].xyz;
        #endif`);
      s.fragmentShader = s.fragmentShader.replace('varying vec3 vLocal;', `varying vec3 vLocal;${CORTE}`).replace('float mancha=', `${CORTAR}\nfloat mancha=`);
    };
  }
  if (frente) { // peças repetidas em volta de um centro: as que ficam entre ele e a câmera encolhem até sumir, de qualquer lado que se olhe
    const antes = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      antes(s);
      s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#ifdef USE_INSTANCING
        vec3 fC=modelMatrix[3].xyz,fI=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz-fC;
        transformed*=1.-smoothstep(${NA_FRENTE - 0.07},${NA_FRENTE + 0.07},dot(fI,cameraPosition-fC)/max(1e-6,length(fI)*length(cameraPosition-fC)));
        #endif
        #include <project_vertex>`);
    };
  }
  if (fatia) { // corte por um plano: o avesso ganha cor lisa, e a peça parece maciça
    const antes = m.onBeforeCompile, liso = fatia === true ? 'diffuseColor.rgb*.72' : `vec3(${new THREE.Color(fatia).toArray().map((x) => (x * 0.72).toFixed(4))})`;
    m.onBeforeCompile = (s) => {
      antes(s);
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if(!gl_FrontFacing)outgoingLight=' + liso + '+totalEmissiveRadiance;\n#include <opaque_fragment>');
    };
  }
  m.customProgramCacheKey = () => `tecido${janela ? 'J' : ''}${repouso ? 'R' : ''}${some ? 'S' : ''}${corte ? 'C' : ''}${amplo ? 'A' : ''}${fatia ? `F${fatia}` : ''}${frente ? 'E' : ''}`;
  return m;
}

/** Membrana transparente: quase invisível de frente e marcada na borda, como no microscópio. */
export function membrana(cor, { centro = 0.06, borda = 0.85, curva = 2.2, dentro = false, janela = null, corte = null } = {}) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, clipping: true, side: dentro ? THREE.BackSide : THREE.FrontSide,
    uniforms: { cor: { value: new THREE.Color(cor) }, centro: { value: centro }, borda: { value: borda }, curva: { value: curva }, realce: { value: 0 }, opacidade: { value: 1 } },
    vertexShader: `varying vec3 n,v,vRep,vCor;
      #include <clipping_planes_pars_vertex>
      void main(){vRep=vCor=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;
      vec4 mvPosition=p;
      #include <clipping_planes_vertex>
      }`,
    fragmentShader: `uniform vec3 cor;uniform float centro,borda,curva,realce,opacidade;varying vec3 n,v;${janela ? JANELA : ''}${corte ? CORTE : ''}${janela || corte ? RUIDO : ''}
      #include <clipping_planes_pars_fragment>
      void main(){
      #include <clipping_planes_fragment>
      ${janela ? ABRIR : ''}${corte ? CORTAR : ''}float f=pow(1.-abs(dot(normalize(n),normalize(v))),curva);
      vec3 c=mix(cor,vec3(.45,.76,1.),realce*.7);
      gl_FragColor=vec4(c*(.75+.45*f),clamp(mix(centro,borda,f)+realce*.12,0.,1.)*opacidade);
      #include <colorspace_fragment>
      }`,
  });
  if (janela) ligarJanela(m.uniforms, janela);
  if (corte) ligarCorte(m.uniforms, corte);
  m.userData.membrana = true;
  return m;
}
