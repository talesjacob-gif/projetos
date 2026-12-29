// Pasqualin em 3D, com o modelo, a luz e as escamas do Laboratório de Avatares.
const LAB = new URL('../../../Laboratorio-de-Avatares-3D/', import.meta.url).href
const FASES = [1, 2, 3, -1, -2]
export async function abrir(canvas) {
  const [T, { criarCena, iluminar }] = await Promise.all([import(LAB + 'vendor/three.bundle.js'), import(LAB + 'cena.js')])
  const motor = criarCena(T, canvas), { render, cena, camera } = motor
  const modelo = (await motor.loader.loadAsync(LAB + 'pasqualin/v9.1/Pasqualin.glb')).scene
  const n = (x) => modelo.getObjectByName(x)
  modelo.position.y = -1.38; cena.add(modelo); iluminar(motor, modelo, 'v91')
  const caixa = new Map(), rosto = n('Rosto'), boca = n('Boca'), palpebras = []
  for (const l of ['E', 'D']) for (const p of ['superior', 'inferior']) palpebras.push(n(`Palpebra_${p}_${l}`))
  let ang = 0, alvoAng = 0, sorriso = 0, curioso = 0, cara = 'desconfiado', pisca = 0, vivo = true, sujo = true, t0 = 0, visto = false
  const pintar = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return
    const pr = Math.min(devicePixelRatio, 2)
    if (caixa.get('w') !== w || caixa.get('h') !== h) { caixa.set('w', w).set('h', h); render.setPixelRatio(pr); render.setSize(w, h, false) }
    // Mesmo enquadramento do visor do Laboratório; de lado, abre um pouco para caber a cauda.
    const d = 1.68 + 1.04 * Math.pow(Math.abs(Math.sin(ang)), 0.75), ax = Math.max(1, w / h), ay = Math.max(1, h / w)
    Object.assign(camera, { left: -d * ax, right: d * ax, top: d * ay, bottom: -d * ay })
    camera.position.set(10 * Math.sin(ang) * Math.cos(0.1) - 0.026, 10 * Math.sin(0.1) - 0.04, 10 * Math.cos(ang) * Math.cos(0.1)); camera.lookAt(-0.026, -0.04, 0); camera.updateProjectionMatrix()
    rosto.morphTargetInfluences[rosto.morphTargetDictionary.Sorriso] = sorriso; rosto.morphTargetInfluences[rosto.morphTargetDictionary.Curioso] = curioso; boca.morphTargetInfluences[0] = sorriso
    for (const p of palpebras) { const ini = (p.name.includes('inferior') ? 1.02 * sorriso : 0) - 2 * curioso, passo = ini + (3 - ini) * pisca; FASES.forEach((f, j) => { p.morphTargetInfluences[j] = Math.max(0, 1 - Math.abs(passo - f)) }) }
    render.render(cena, camera)
  }
  const laco = (t) => {
    if (!vivo) return
    requestAnimationFrame(laco)
    const d = Math.min(0.05, (t - t0) / 1000 || 0), k = 1 - Math.exp(-9 * d); t0 = t
    const s = +(cara === 'sorriso'), c = +(cara === 'curioso'), f = (t / 1000) % 4.4, p = Math.max(0, 1 - Math.abs(f - 3.6) / 0.16)
    if (Math.abs(s - sorriso) + Math.abs(c - curioso) + Math.abs(alvoAng - ang) > 0.002 || p || pisca) sujo = true
    sorriso += (s - sorriso) * k; curioso += (c - curioso) * k; ang += (alvoAng - ang) * k; pisca = p * p * (3 - 2 * p)
    if (sujo && !document.hidden) { pintar(); sujo = false; visto = true }
  }
  const ro = new ResizeObserver(() => { sujo = true }); ro.observe(canvas)
  requestAnimationFrame(laco)
  return {
    cara: (n) => { cara = n; sujo = true }, girar: (d) => { alvoAng += d }, frente: () => { alvoAng = Math.round(alvoAng / (2 * Math.PI)) * 2 * Math.PI }, pronto: () => visto,
    // Usado pela receita para gerar as imagens das salas, sem piscar.
    foto: (n) => { sorriso = +(n === 'sorriso'); curioso = +(n === 'curioso'); cara = n; pisca = 0; ang = alvoAng = 0; pintar(); return canvas.toDataURL('image/png') },
    fechar: () => { vivo = false; ro.disconnect(); modelo.traverse((o) => { o.geometry?.dispose(); [o.material].flat().forEach((m) => m?.dispose?.()) }); render.dispose(); render.forceContextLoss() },
  }
}
