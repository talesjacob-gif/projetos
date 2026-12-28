import * as THREE from 'three';

// Ruído contínuo em 3D: dá textura de tecido sem precisar de imagem.
const RUIDO = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tec(vec3 p){return r3(p)*.62+r3(p*2.7+7.)*.38;}`;

/** Tecido: brilho úmido, manchas suaves e relevo fino. `escala` é a frequência da textura. */
export function tecido(cor, { escala = 9, relevo = 0.035, osso = false } = {}) {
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
      .replace('#include <common>', `#include <common>\nvarying vec3 vLocal;uniform float uEscala,uRelevo;${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float mancha=tec(vLocal*uEscala);
        diffuseColor.rgb*=mix(vec3(.80,.70,.70),vec3(1.12,1.10,1.08),mancha);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 q=vLocal*uEscala*3.;float n0=tec(q);
        vec3 g=vec3(tec(q+vec3(.12,0,0))-n0,tec(q+vec3(0,.12,0))-n0,tec(q+vec3(0,0,.12))-n0)/.12;
        g=mat3(viewMatrix)*g;
        normal=normalize(normal-uRelevo*4.*(g-dot(g,normal)*normal));`);
  };
  m.customProgramCacheKey = () => 'tecido';
  return m;
}

/** Membrana transparente: quase invisível de frente e marcada na borda, como no microscópio. */
export function membrana(cor, { centro = 0.06, borda = 0.85, curva = 2.2, dentro = false } = {}) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: dentro ? THREE.BackSide : THREE.FrontSide,
    uniforms: { cor: { value: new THREE.Color(cor) }, centro: { value: centro }, borda: { value: borda }, curva: { value: curva }, realce: { value: 0 }, opacidade: { value: 1 } },
    vertexShader: `varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform vec3 cor;uniform float centro,borda,curva,realce,opacidade;varying vec3 n,v;
      void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),curva);
      vec3 c=mix(cor,vec3(.243,.902,.659),realce*.7);
      gl_FragColor=vec4(c*(.75+.45*f),clamp(mix(centro,borda,f)+realce*.12,0.,1.)*opacidade);
      #include <colorspace_fragment>
      }`,
  });
  m.userData.membrana = true;
  return m;
}
