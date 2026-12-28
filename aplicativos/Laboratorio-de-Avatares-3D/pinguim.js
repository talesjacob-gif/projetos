import {
  WebGLRenderer,
  AnimationMixer,
  OrthographicCamera,
  Scene,
  Vector3,
  MeshBasicMaterial,
  SRGBColorSpace,
  GLTFLoader,
} from './vendor/three.bundle.js'

// A cena usa um GLB autônomo com as mesmas animações que o Godot importa.
// O toque acrescenta o desvio do olhar sem gravá-lo sobre os quadros do clipe.
export async function carregar3D(canvas) {
  const { scene, animations } = await new GLTFLoader().loadAsync('./acervo/pinguim.glb')
  const render = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  render.outputColorSpace = SRGBColorSpace
  const mundo = new Scene()
  const camera = new OrthographicCamera(-0.375, 0.375, 0.756, -0.044, 0.1, 5)
  camera.position.z = 2
  mundo.add(scene)
  const sombras = prepararFilhote(scene)
  const mixer = new AnimationMixer(scene)
  const clipes = new Map(animations.map((clip) => [clip.name, mixer.clipAction(clip)]))
  const cranio = scene.getObjectByName('Cabeca')
  const olhos = ['Olho_E', 'Olho_D'].map((id) => scene.getObjectByName(id))
  const cabecaOriginal = cranio.quaternion.clone()
  const olhosOriginais = olhos.map((o) => o.position.clone())
  let ativo
  return (nome, segundo, { angulo, altura, zoom, foco }, dx, dy) => {
    const pixels = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))
    if (canvas.width !== pixels) render.setSize(pixels, pixels, false)
    const centro = foco ? 0.526 : 0.35
    const raio = (foco ? 0.204 : 0.415) / zoom
    camera.left = -raio
    camera.right = raio
    camera.bottom = -raio
    camera.top = raio
    camera.position.set(
      2 * Math.sin(angulo) * Math.cos(altura),
      centro + 2 * Math.sin(altura),
      2 * Math.cos(angulo) * Math.cos(altura),
    )
    camera.lookAt(0, centro, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const alvo = clipes.get(nome === 'olhar' ? 'Respirar_e_olhar' : nome)
    if (alvo !== ativo) {
      ativo?.stop()
      ativo = alvo
      ativo.play()
    }
    mixer.setTime(segundo)
    cabecaOriginal.copy(cranio.quaternion)
    olhos.forEach((o, i) => olhosOriginais[i].copy(o.position))
    cranio.rotateY(dx * 0.18)
    cranio.rotateX(dy * 0.11)
    for (const olho of olhos) {
      olho.position.x += dx * 0.0037
      olho.position.y -= dy * 0.0024
    }
    sombras(camera.matrixWorldInverse)
    render.render(mundo, camera)
    cranio.quaternion.copy(cabecaOriginal)
    olhos.forEach((o, i) => o.position.copy(olhosOriginais[i]))
  }
}

// A sombra acompanha os ossos no espaço da câmera mesmo com o modelo girado.
function sombrear(peito, scene) {
  const juntas = ['E', 'D'].flatMap((id) =>
    [0, 3, 6].map((i) => scene.getObjectByName('Asa_' + id + '_' + i)),
  )
  const pontos = juntas.map(() => new Vector3())
  peito.onBeforeCompile = (programa) => {
    programa.uniforms.articulacoes = { value: pontos }
    programa.vertexShader =
      'varying float alturaPena; varying vec3 mundo; varying vec3 normalPena; varying vec2 arte;\n' +
      programa.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nnormalPena=normalize(transformedNormal);arte=uv; alturaPena=(modelMatrix*vec4(transformed,1.)).y; mundo=(modelViewMatrix*vec4(transformed,1.)).xyz;',
      )
    programa.fragmentShader =
      `
      varying float alturaPena; varying vec3 mundo; varying vec3 normalPena; varying vec2 arte;
      uniform vec3 articulacoes[6];
      float sombraDeAsa(vec3 a,vec3 b){
        vec2 ab=b.xy-a.xy;
        vec2 r=mundo.xy-a.xy-vec2(-.004,-.009);
        float t=clamp(dot(r,ab)/max(.000001,dot(ab,ab)),0.,1.);
        float dz=mix(a.z,b.z,t)-mundo.z;
        float frente=smoothstep(-.045,.028,dz)*(1.-smoothstep(.115,.285,dz));
        return frente*(1.-smoothstep(.016,.063+max(dz,0.)*.067,length(r-ab*t)));
      }
    ` +
      programa.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       float sombra=0.;
       for(int i=0;i<6;i+=3){
          sombra=max(sombra,sombraDeAsa(articulacoes[i],articulacoes[i+1]));
          sombra=max(sombra,sombraDeAsa(articulacoes[i+1],articulacoes[i+2]));
       }
       vec3 n=normalize(normalPena);
       float asa = step(.74,arte.x)*smoothstep(.012,.24,fract(arte.y*2.));
       // Luz suave na plumagem, orientada pela superfície já animada.
       float key = dot(n,normalize(vec3(.30,.72,.68)));
       float penugem = 1.-smoothstep(.30,.44,alturaPena);
       float fator = mix(.04+.12*penugem,.36,asa);
       float recorte = pow(1.-max(0.,n.z),3.);
       float reflexo = (.05+.11*max(n.y,0.))*recorte;
       float luz = 1.+fator*(key-.52)+reflexo;
       outgoingLight*=luz*(1.-.46*sombra*(1.-.82*asa));

       #include <opaque_fragment>
    `,
      )
  }
  return (vista) => juntas.forEach((j, i) => j.getWorldPosition(pontos[i]).applyMatrix4(vista))
}

export function prepararFilhote(scene) {
  let sombras
  scene.traverse((obj) => {
    if (!obj.isMesh) return
    const { name, map } = obj.material
    obj.material.dispose()
    obj.material = new MeshBasicMaterial({
      name,
      map,
      transparent: true,
      vertexColors: true,
      alphaTest: 0.015,
    })
    if (name === 'Tronco') sombras = sombrear(obj.material, scene)
    obj.renderOrder = name === 'Tronco' ? 0 : 1
    obj.frustumCulled = false
  })
  return sombras
}
