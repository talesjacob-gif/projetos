// Visualizador do modelo em exame. O 3D só carrega quando alguém abre um modelo.
import * as T from 'three'
import { OrbitControls } from '../bibliotecas/three/controls/OrbitControls.js'
import { GLTFLoader } from '../bibliotecas/three/loaders/GLTFLoader.js'
import { RoomEnvironment } from '../bibliotecas/three/environments/RoomEnvironment.js'
export async function abrir(caixa, url, parado) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true })
  r.setPixelRatio(Math.min(devicePixelRatio, 2))
  r.toneMapping = T.ACESFilmicToneMapping
  caixa.append(r.domElement)
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.01, 100), pm = new T.PMREMGenerator(r)
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  const luz = new T.DirectionalLight('#fff', 1.6); luz.position.set(2, 4, 3); cena.add(luz)
  const o = new OrbitControls(cam, r.domElement)
  o.enableDamping = true; o.autoRotate = !parado; o.autoRotateSpeed = 1.2; o.enablePan = false
  let vivo = true, mix = null
  const fechar = () => { vivo = false; ro.disconnect(); o.dispose(); cena.traverse((x) => { x.geometry?.dispose(); [x.material].flat().forEach((m) => m?.dispose?.()) }); pm.dispose(); r.dispose(); r.forceContextLoss() }
  const medir = () => { const { clientWidth: w, clientHeight: h } = caixa; if (w && h) { r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() } }
  const ro = new ResizeObserver(medir); ro.observe(caixa); medir()
  try {
    const g = await new GLTFLoader().loadAsync(url)
    if (!vivo) return { fechar }
    const cx = new T.Box3().setFromObject(g.scene), t = cx.getSize(new T.Vector3()), k = 2 / Math.max(t.x, t.y, t.z)
    g.scene.position.copy(cx.getCenter(new T.Vector3())).multiplyScalar(-k); g.scene.scale.setScalar(k)
    cena.add(g.scene)
    cam.position.set(1.5, 0.9, 4.2); o.minDistance = 1; o.maxDistance = 9
    if (g.animations.length && !parado) { mix = new T.AnimationMixer(g.scene); mix.clipAction(g.animations[0]).play() }
    const rel = new T.Clock()
    const laco = () => { if (!vivo) return; requestAnimationFrame(laco); mix?.update(rel.getDelta()); o.update(); r.render(cena, cam) }
    laco()
    return { fechar, animacoes: g.animations.length }
  } catch (e) { fechar(); r.domElement.remove(); throw e }
}
